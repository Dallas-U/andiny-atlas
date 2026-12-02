from datetime import UTC, datetime

from app.core.constants import InvestigationStatus
from app.domain import (
    Case,
    Customer,
    InvestigationResult,
)
from app.models.query import (
    CaseQuery,
    CaseSortField,
    SortOrder,
)
from app.repositories.case_repository import CaseRepository


def build_case(
    case_id: str = "case-001",
    customer_name: str = "John Doe",
    phone_number: str = "08021234567",
    created_by: str = "user-001",
    status: InvestigationStatus | str = InvestigationStatus.RESOLVED,
    timestamp: datetime = datetime(
        2026,
        7,
        11,
        10,
        0,
        tzinfo=UTC,
    ),
) -> Case:
    """Build a repository test domain case."""

    if isinstance(status, str):
        status = InvestigationStatus(status)

    return Case(
        case_id=case_id,
        timestamp=timestamp,
        customer=Customer(
            name=customer_name,
            phone_number=phone_number,
        ),
        created_by=created_by,
        result=InvestigationResult(
            status=status,
            reason="Repository test investigation.",
            next_action="No further action required.",
        ),
    )


def test_get_all_cases_returns_empty_collection(
    isolated_repository: CaseRepository,
):
    cases = isolated_repository.get_all_cases()

    assert cases == []


def test_create_case_and_get_all_cases(
    isolated_repository: CaseRepository,
):
    expected_case = build_case()

    isolated_repository.create_case(expected_case)

    cases = isolated_repository.get_all_cases()

    assert cases == [expected_case]


def test_get_case_by_id(
    isolated_repository: CaseRepository,
):
    expected_case = build_case()

    isolated_repository.create_case(expected_case)

    case = isolated_repository.get_case_by_id("case-001")

    assert case == expected_case


def test_get_case_by_id_returns_none_when_missing(
    isolated_repository: CaseRepository,
):
    case = isolated_repository.get_case_by_id("unknown-id")

    assert case is None


def test_search_cases(
    isolated_repository: CaseRepository,
):
    first_case = build_case()

    second_case = build_case(
        case_id="case-002",
        customer_name="Jane Doe",
        phone_number="08029876543",
        status=InvestigationStatus.WAITING,
    )

    isolated_repository.create_case(first_case)
    isolated_repository.create_case(second_case)

    results = isolated_repository.search_cases(
        customer_name="jane doe",
    )

    assert results == [second_case]


def test_query_cases_paginates_results(
    isolated_repository: CaseRepository,
):
    first_case = build_case(
        case_id="case-001",
        timestamp=datetime(
            2026,
            7,
            11,
            10,
            0,
            tzinfo=UTC,
        ),
    )

    second_case = build_case(
        case_id="case-002",
        timestamp=datetime(
            2026,
            7,
            11,
            11,
            0,
            tzinfo=UTC,
        ),
    )

    third_case = build_case(
        case_id="case-003",
        timestamp=datetime(
            2026,
            7,
            11,
            12,
            0,
            tzinfo=UTC,
        ),
    )

    isolated_repository.create_case(first_case)
    isolated_repository.create_case(second_case)
    isolated_repository.create_case(third_case)

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(
            page=2,
            page_size=1,
            sort_by=CaseSortField.TIMESTAMP,
            sort_order=SortOrder.ASC,
        )
    )

    assert total_records == 3
    assert cases == [second_case]


def test_query_cases_returns_total_matching_records(
    isolated_repository: CaseRepository,
):
    isolated_repository.create_case(
        build_case(
            case_id="case-001",
            status=InvestigationStatus.RESOLVED,
        )
    )

    isolated_repository.create_case(
        build_case(
            case_id="case-002",
            status=InvestigationStatus.RESOLVED,
        )
    )

    isolated_repository.create_case(
        build_case(
            case_id="case-003",
            status=InvestigationStatus.WAITING,
        )
    )

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(
            page=1,
            page_size=1,
            status=InvestigationStatus.RESOLVED,
        )
    )

    assert total_records == 2
    assert len(cases) == 1


def test_query_cases_sorts_by_customer_name_ascending(
    isolated_repository: CaseRepository,
):
    charlie_case = build_case(
        case_id="case-001",
        customer_name="Charlie Doe",
    )

    alice_case = build_case(
        case_id="case-002",
        customer_name="Alice Doe",
    )

    bob_case = build_case(
        case_id="case-003",
        customer_name="Bob Doe",
    )

    isolated_repository.create_case(charlie_case)
    isolated_repository.create_case(alice_case)
    isolated_repository.create_case(bob_case)

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(
            sort_by=CaseSortField.CUSTOMER_NAME,
            sort_order=SortOrder.ASC,
        )
    )

    assert total_records == 3
    assert [case.customer.name for case in cases] == [
        "Alice Doe",
        "Bob Doe",
        "Charlie Doe",
    ]


def test_query_cases_sorts_by_timestamp_descending(
    isolated_repository: CaseRepository,
):
    oldest_case = build_case(
        case_id="case-001",
        timestamp=datetime(
            2026,
            7,
            11,
            10,
            0,
            tzinfo=UTC,
        ),
    )

    newest_case = build_case(
        case_id="case-002",
        timestamp=datetime(
            2026,
            7,
            11,
            12,
            0,
            tzinfo=UTC,
        ),
    )

    middle_case = build_case(
        case_id="case-003",
        timestamp=datetime(
            2026,
            7,
            11,
            11,
            0,
            tzinfo=UTC,
        ),
    )

    isolated_repository.create_case(oldest_case)
    isolated_repository.create_case(newest_case)
    isolated_repository.create_case(middle_case)

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(
            sort_by=CaseSortField.TIMESTAMP,
            sort_order=SortOrder.DESC,
        )
    )

    assert total_records == 3
    assert [case.case_id for case in cases] == [
        "case-002",
        "case-003",
        "case-001",
    ]


def test_query_cases_filters_by_status(
    isolated_repository: CaseRepository,
):
    resolved_case = build_case(
        case_id="case-001",
        status=InvestigationStatus.RESOLVED,
    )

    waiting_case = build_case(
        case_id="case-002",
        status=InvestigationStatus.WAITING,
    )

    isolated_repository.create_case(resolved_case)
    isolated_repository.create_case(waiting_case)

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(
            status=InvestigationStatus.WAITING,
        )
    )

    assert total_records == 1
    assert cases == [waiting_case]


def test_query_cases_filters_by_created_by(
    isolated_repository: CaseRepository,
):
    first_user_case = build_case(
        case_id="case-001",
        created_by="user-001",
    )

    second_user_case = build_case(
        case_id="case-002",
        created_by="user-002",
    )

    isolated_repository.create_case(first_user_case)
    isolated_repository.create_case(second_user_case)

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(
            created_by="user-002",
        )
    )

    assert total_records == 1
    assert cases == [second_user_case]


def test_query_cases_combines_filters(
    isolated_repository: CaseRepository,
):
    matching_case = build_case(
        case_id="case-001",
        customer_name="Jane Doe",
        phone_number="08029876543",
        created_by="user-002",
        status=InvestigationStatus.ESCALATED,
    )

    wrong_status_case = build_case(
        case_id="case-002",
        customer_name="Jane Doe",
        phone_number="08029876543",
        created_by="user-002",
        status=InvestigationStatus.RESOLVED,
    )

    other_user_case = build_case(
        case_id="case-003",
        customer_name="Jane Doe",
        phone_number="08029876543",
        created_by="user-003",
        status=InvestigationStatus.ESCALATED,
    )

    isolated_repository.create_case(matching_case)
    isolated_repository.create_case(wrong_status_case)
    isolated_repository.create_case(other_user_case)

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(
            customer_name="jane doe",
            phone_number="08029876543",
            created_by="user-002",
            status=InvestigationStatus.ESCALATED,
        )
    )

    assert total_records == 1
    assert cases == [matching_case]


def test_query_cases_returns_empty_page_beyond_available_results(
    isolated_repository: CaseRepository,
):
    isolated_repository.create_case(
        build_case(
            case_id="case-001",
        )
    )

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(
            page=3,
            page_size=10,
        )
    )

    assert total_records == 1
    assert cases == []


def test_update_case_updates_editable_fields(
    isolated_repository: CaseRepository,
):
    original_case = build_case()

    isolated_repository.create_case(original_case)

    updated_case = isolated_repository.update_case(
        case_id="case-001",
        status=InvestigationStatus.ESCALATED.value,
        reason="Additional technical review is required.",
        next_action="Escalate to the engineering team.",
    )

    assert updated_case is not None
    assert updated_case.result == InvestigationResult(
        status=InvestigationStatus.ESCALATED,
        reason="Additional technical review is required.",
        next_action="Escalate to the engineering team.",
    )


def test_update_case_returns_none_when_case_is_missing(
    isolated_repository: CaseRepository,
):
    updated_case = isolated_repository.update_case(
        case_id="unknown-id",
        status=InvestigationStatus.RESOLVED.value,
        reason="Investigation completed.",
        next_action="Close the case.",
    )

    assert updated_case is None


def test_update_case_preserves_immutable_fields(
    isolated_repository: CaseRepository,
):
    original_case = build_case(
        case_id="case-001",
        customer_name="Jane Doe",
        phone_number="08029876543",
        created_by="user-002",
        timestamp=datetime(
            2026,
            7,
            11,
            12,
            30,
            tzinfo=UTC,
        ),
    )

    isolated_repository.create_case(original_case)

    updated_case = isolated_repository.update_case(
        case_id="case-001",
        status=InvestigationStatus.WAITING.value,
        reason="Awaiting customer confirmation.",
        next_action="Contact the customer again.",
    )

    assert updated_case is not None
    assert updated_case.case_id == original_case.case_id
    assert updated_case.timestamp == original_case.timestamp
    assert updated_case.customer == original_case.customer
    assert updated_case.created_by == original_case.created_by


def test_update_case_changes_persist_after_fresh_read(
    isolated_repository: CaseRepository,
):
    isolated_repository.create_case(
        build_case(
            case_id="case-001",
            status=InvestigationStatus.WAITING,
        )
    )

    isolated_repository.update_case(
        case_id="case-001",
        status=InvestigationStatus.RESOLVED.value,
        reason="Customer confirmed successful resolution.",
        next_action="Close the investigation.",
    )

    persisted_case = isolated_repository.get_case_by_id(
        "case-001",
    )

    assert persisted_case is not None
    assert persisted_case.result == InvestigationResult(
        status=InvestigationStatus.RESOLVED,
        reason="Customer confirmed successful resolution.",
        next_action="Close the investigation.",
    )


def test_get_statistics(
    isolated_repository: CaseRepository,
):
    isolated_repository.create_case(
        build_case(
            case_id="case-001",
            status=InvestigationStatus.RESOLVED,
        )
    )

    isolated_repository.create_case(
        build_case(
            case_id="case-002",
            status=InvestigationStatus.WAITING,
        )
    )

    isolated_repository.create_case(
        build_case(
            case_id="case-003",
            status=InvestigationStatus.TECHNICAL_INVESTIGATION,
        )
    )

    isolated_repository.create_case(
        build_case(
            case_id="case-004",
            status=InvestigationStatus.ESCALATED,
        )
    )

    statistics = isolated_repository.get_statistics()

    assert statistics == {
        "total_cases": 4,
        "resolved_cases": 1,
        "pending_cases": 2,
        "escalated_cases": 1,
    }


def test_search_cases_matches_partial_customer_name_case_insensitively(
    isolated_repository: CaseRepository,
):
    case = build_case(
        customer_name="Demo Borrower — LN-38117",
    )
    isolated_repository.create_case(case)

    first_name_results = isolated_repository.search_cases(
        customer_name="demo",
    )
    surname_results = isolated_repository.search_cases(
        customer_name="BORROWER",
    )

    assert first_name_results == [case]
    assert surname_results == [case]


def test_query_cases_matches_partial_customer_name_case_insensitively(
    isolated_repository: CaseRepository,
):
    case = build_case(
        customer_name="Demo Borrower",
    )
    isolated_repository.create_case(case)

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(customer_name="bOrRoW"),
    )

    assert total_records == 1
    assert cases == [case]


def test_query_cases_combines_partial_name_phone_and_status_filters(
    isolated_repository: CaseRepository,
):
    matching_case = build_case(
        case_id="case-001",
        customer_name="Demo Borrower",
        phone_number="08029876543",
        status=InvestigationStatus.ESCALATED,
    )

    wrong_phone_case = build_case(
        case_id="case-002",
        customer_name="Demo Borrower",
        phone_number="08021111111",
        status=InvestigationStatus.ESCALATED,
    )

    wrong_status_case = build_case(
        case_id="case-003",
        customer_name="Demo Borrower",
        phone_number="08029876543",
        status=InvestigationStatus.RESOLVED,
    )

    isolated_repository.create_case(matching_case)
    isolated_repository.create_case(wrong_phone_case)
    isolated_repository.create_case(wrong_status_case)

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(
            customer_name="borrow",
            phone_number="08029876543",
            status=InvestigationStatus.ESCALATED,
        )
    )

    assert total_records == 1
    assert cases == [matching_case]


def test_query_cases_paginates_partial_name_matches_and_preserves_total(
    isolated_repository: CaseRepository,
):
    first_case = build_case(
        case_id="case-001",
        customer_name="Demo Borrower One",
        timestamp=datetime(2026, 7, 11, 10, 0, tzinfo=UTC),
    )

    second_case = build_case(
        case_id="case-002",
        customer_name="Demo Borrower Two",
        timestamp=datetime(2026, 7, 11, 11, 0, tzinfo=UTC),
    )

    third_case = build_case(
        case_id="case-003",
        customer_name="Demo Borrower Three",
        timestamp=datetime(2026, 7, 11, 12, 0, tzinfo=UTC),
    )

    non_matching_case = build_case(
        case_id="case-004",
        customer_name="Other Customer",
        timestamp=datetime(2026, 7, 11, 13, 0, tzinfo=UTC),
    )

    for case in (
        first_case,
        second_case,
        third_case,
        non_matching_case,
    ):
        isolated_repository.create_case(case)

    cases, total_records = isolated_repository.query_cases(
        CaseQuery(
            customer_name="demo",
            page=2,
            page_size=1,
            sort_by=CaseSortField.TIMESTAMP,
            sort_order=SortOrder.ASC,
        )
    )

    assert total_records == 3
    assert cases == [second_case]
