from __future__ import annotations

from collections.abc import Callable
from datetime import UTC, datetime
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.dependencies import (
    get_current_user,
    get_user_administration_service,
)
from app.domain import Organization, User, UserRole
from app.main import app
from app.repositories.organization_repository import OrganizationRepository
from app.repositories.user_repository import UserRepository
from app.services.user_administration_service import UserAdministrationService


def _new_user(
    *,
    organization_id: str | None,
    role: UserRole = UserRole.AGENT,
    is_active: bool = True,
    email: str | None = None,
) -> User:
    user_id = str(uuid4())
    return User(
        id=user_id,
        full_name=f"Test User {user_id[:8]}",
        email=email or f"{user_id}@example.com",
        hashed_password="test-only-password-hash",
        is_active=is_active,
        created_at=datetime.now(UTC),
        role=role,
        organization_id=organization_id,
    )


def _seed_user(
    repository: UserRepository,
    *,
    organization_id: str | None,
    role: UserRole = UserRole.AGENT,
    is_active: bool = True,
) -> User:
    user = _new_user(
        organization_id=organization_id,
        role=role,
        is_active=is_active,
    )
    return repository.create_user(user)


def _seed_organization(
    repository: OrganizationRepository,
    *,
    is_active: bool = True,
) -> Organization:
    organization_id = str(uuid4())
    organization = Organization(
        organization_id=organization_id,
        name=f"Test Organization {organization_id[:8]}",
        code=f"ORG-{organization_id[:8]}",
        industry="Technology",
        contact_email=f"{organization_id[:8]}@example.com",
        is_active=is_active,
        created_at=datetime.now(UTC),
    )
    return repository.create(organization)


@pytest.fixture
def admin_api_client_factory(
    isolated_user_repository: UserRepository,
    isolated_organization_repository: OrganizationRepository,
) -> Callable[[User | None], TestClient]:
    """Provide real admin routes and services over isolated test repositories."""

    service = UserAdministrationService(
        repository=isolated_user_repository,
        organization_repository=isolated_organization_repository,
    )

    original_overrides = app.dependency_overrides.copy()
    app.dependency_overrides[get_user_administration_service] = (
        lambda: service
    )

    def make_client(current_user: User | None = None) -> TestClient:
        if current_user is None:
            app.dependency_overrides.pop(get_current_user, None)
        else:
            app.dependency_overrides[get_current_user] = (
                lambda: current_user
            )

        return TestClient(app)

    try:
        yield make_client
    finally:
        app.dependency_overrides.clear()
        app.dependency_overrides.update(original_overrides)


def test_unauthenticated_user_cannot_access_administration_api(
    admin_api_client_factory,
):
    with admin_api_client_factory() as client:
        response = client.get("/admin/users")

    assert response.status_code == 401


@pytest.mark.parametrize(
    "role",
    [UserRole.AGENT, UserRole.SUPERVISOR],
    ids=["agent", "supervisor"],
)
def test_non_administrator_roles_are_denied_administration_access(
    admin_api_client_factory,
    role,
):
    user = _new_user(
        organization_id=str(uuid4()),
        role=role,
    )

    with admin_api_client_factory(user) as client:
        response = client.get("/admin/users")

    assert response.status_code == 403


def test_customer_admin_listing_is_restricted_to_own_organization(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
):
    alpha = _seed_organization(isolated_organization_repository)
    beta = _seed_organization(isolated_organization_repository)

    admin = _seed_user(
        isolated_user_repository,
        organization_id=alpha.organization_id,
        role=UserRole.ADMIN,
    )
    alpha_user = _seed_user(
        isolated_user_repository,
        organization_id=alpha.organization_id,
    )
    beta_user = _seed_user(
        isolated_user_repository,
        organization_id=beta.organization_id,
    )

    with admin_api_client_factory(admin) as client:
        response = client.get("/admin/users")

    assert response.status_code == 200
    payload = response.json()
    returned_ids = {item["id"] for item in payload["users"]}

    assert payload["total"] == 2
    assert admin.id in returned_ids
    assert alpha_user.id in returned_ids
    assert beta_user.id not in returned_ids
    assert all(
        item["organization_id"] == alpha.organization_id
        for item in payload["users"]
    )


def test_super_admin_listing_includes_users_across_tenants(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
):
    alpha = _seed_organization(isolated_organization_repository)
    beta = _seed_organization(isolated_organization_repository)

    super_admin = _seed_user(
        isolated_user_repository,
        organization_id=None,
        role=UserRole.SUPER_ADMIN,
    )
    alpha_user = _seed_user(
        isolated_user_repository,
        organization_id=alpha.organization_id,
    )
    beta_user = _seed_user(
        isolated_user_repository,
        organization_id=beta.organization_id,
    )

    with admin_api_client_factory(super_admin) as client:
        response = client.get("/admin/users")

    assert response.status_code == 200
    returned_ids = {item["id"] for item in response.json()["users"]}

    assert {super_admin.id, alpha_user.id, beta_user.id}.issubset(
        returned_ids
    )


def test_customer_admin_cannot_retrieve_foreign_tenant_user(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
):
    alpha = _seed_organization(isolated_organization_repository)
    beta = _seed_organization(isolated_organization_repository)

    admin = _seed_user(
        isolated_user_repository,
        organization_id=alpha.organization_id,
        role=UserRole.ADMIN,
    )
    foreign_user = _seed_user(
        isolated_user_repository,
        organization_id=beta.organization_id,
    )

    with admin_api_client_factory(admin) as client:
        response = client.get(f"/admin/users/{foreign_user.id}")

    assert response.status_code == 404


def test_customer_admin_creation_is_bound_to_authenticated_tenant(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
):
    alpha = _seed_organization(isolated_organization_repository)
    beta = _seed_organization(isolated_organization_repository)

    admin = _seed_user(
        isolated_user_repository,
        organization_id=alpha.organization_id,
        role=UserRole.ADMIN,
    )

    with admin_api_client_factory(admin) as client:
        response = client.post(
            "/admin/users",
            json={
                "full_name": "Tenant Scoped User",
                "email": "tenant-scoped-user@example.com",
                "password": "LocalTestPassword123!",
                "role": UserRole.AGENT.value,
                "organization_id": beta.organization_id,
            },
        )

    assert response.status_code == 201
    assert response.json()["organization_id"] == alpha.organization_id
    assert response.json()["organization_id"] != beta.organization_id


def test_customer_admin_cannot_create_super_admin(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
):
    organization = _seed_organization(isolated_organization_repository)
    admin = _seed_user(
        isolated_user_repository,
        organization_id=organization.organization_id,
        role=UserRole.ADMIN,
    )

    with admin_api_client_factory(admin) as client:
        response = client.post(
            "/admin/users",
            json={
                "full_name": "Attempted Platform Admin",
                "email": "attempted-platform-admin@example.com",
                "password": "LocalTestPassword123!",
                "role": UserRole.SUPER_ADMIN.value,
            },
        )

    assert response.status_code == 403


def test_super_admin_can_provision_user_into_active_organization(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
):
    organization = _seed_organization(isolated_organization_repository)
    super_admin = _seed_user(
        isolated_user_repository,
        organization_id=None,
        role=UserRole.SUPER_ADMIN,
    )

    with admin_api_client_factory(super_admin) as client:
        response = client.post(
            "/admin/users",
            json={
                "full_name": "Provisioned Customer User",
                "email": "provisioned-customer-user@example.com",
                "password": "LocalTestPassword123!",
                "role": UserRole.AGENT.value,
                "organization_id": organization.organization_id,
            },
        )

    assert response.status_code == 201
    assert response.json()["organization_id"] == organization.organization_id


@pytest.mark.parametrize(
    "organization_state",
    ["missing", "inactive"],
    ids=["missing-organization", "inactive-organization"],
)
def test_super_admin_provisioning_requires_existing_active_organization(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
    organization_state,
):
    super_admin = _seed_user(
        isolated_user_repository,
        organization_id=None,
        role=UserRole.SUPER_ADMIN,
    )

    if organization_state == "inactive":
        organization = _seed_organization(
            isolated_organization_repository,
            is_active=False,
        )
        target_organization_id = organization.organization_id
    else:
        target_organization_id = str(uuid4())

    with admin_api_client_factory(super_admin) as client:
        response = client.post(
            "/admin/users",
            json={
                "full_name": "Invalid Organization User",
                "email": f"{organization_state}-org-user@example.com",
                "password": "LocalTestPassword123!",
                "role": UserRole.AGENT.value,
                "organization_id": target_organization_id,
            },
        )

    assert response.status_code == 422


def test_customer_admin_cannot_change_user_role(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
):
    organization = _seed_organization(isolated_organization_repository)
    admin = _seed_user(
        isolated_user_repository,
        organization_id=organization.organization_id,
        role=UserRole.ADMIN,
    )
    target = _seed_user(
        isolated_user_repository,
        organization_id=organization.organization_id,
    )

    with admin_api_client_factory(admin) as client:
        response = client.patch(
            f"/admin/users/{target.id}/role",
            json={"role": UserRole.SUPERVISOR.value},
        )

    assert response.status_code == 403

    unchanged = isolated_user_repository.get_user_by_id(target.id)
    assert unchanged is not None
    assert unchanged.role == UserRole.AGENT


def test_super_admin_can_change_another_users_role(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
):
    organization = _seed_organization(isolated_organization_repository)
    super_admin = _seed_user(
        isolated_user_repository,
        organization_id=None,
        role=UserRole.SUPER_ADMIN,
    )
    target = _seed_user(
        isolated_user_repository,
        organization_id=organization.organization_id,
    )

    with admin_api_client_factory(super_admin) as client:
        response = client.patch(
            f"/admin/users/{target.id}/role",
            json={"role": UserRole.SUPERVISOR.value},
        )

    assert response.status_code == 200
    assert response.json()["role"] == UserRole.SUPERVISOR.value

    updated = isolated_user_repository.get_user_by_id(target.id)
    assert updated is not None
    assert updated.role == UserRole.SUPERVISOR


def test_super_admin_cannot_change_own_role(
    admin_api_client_factory,
    isolated_user_repository,
):
    super_admin = _seed_user(
        isolated_user_repository,
        organization_id=None,
        role=UserRole.SUPER_ADMIN,
    )

    with admin_api_client_factory(super_admin) as client:
        response = client.patch(
            f"/admin/users/{super_admin.id}/role",
            json={"role": UserRole.ADMIN.value},
        )

    assert response.status_code == 403

    unchanged = isolated_user_repository.get_user_by_id(super_admin.id)
    assert unchanged is not None
    assert unchanged.role == UserRole.SUPER_ADMIN


@pytest.mark.parametrize(
    ("action", "initial_active_state"),
    [
        ("activate", False),
        ("deactivate", True),
    ],
    ids=["foreign-user-activation", "foreign-user-deactivation"],
)
def test_customer_admin_cannot_change_foreign_users_active_state(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
    action,
    initial_active_state,
):
    alpha = _seed_organization(isolated_organization_repository)
    beta = _seed_organization(isolated_organization_repository)

    admin = _seed_user(
        isolated_user_repository,
        organization_id=alpha.organization_id,
        role=UserRole.ADMIN,
    )
    foreign_user = _seed_user(
        isolated_user_repository,
        organization_id=beta.organization_id,
        is_active=initial_active_state,
    )

    with admin_api_client_factory(admin) as client:
        response = client.post(
            f"/admin/users/{foreign_user.id}/{action}"
        )

    assert response.status_code == 404

    unchanged = isolated_user_repository.get_user_by_id(foreign_user.id)
    assert unchanged is not None
    assert unchanged.is_active is initial_active_state


def test_customer_admin_cannot_deactivate_own_account(
    admin_api_client_factory,
    isolated_user_repository,
    isolated_organization_repository,
):
    organization = _seed_organization(isolated_organization_repository)
    admin = _seed_user(
        isolated_user_repository,
        organization_id=organization.organization_id,
        role=UserRole.ADMIN,
    )

    with admin_api_client_factory(admin) as client:
        response = client.post(
            f"/admin/users/{admin.id}/deactivate"
        )

    assert response.status_code == 403

    unchanged = isolated_user_repository.get_user_by_id(admin.id)
    assert unchanged is not None
    assert unchanged.is_active is True