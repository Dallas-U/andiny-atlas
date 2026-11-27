import type {
    AdminUser,
    CreateAdminUserRequest,
    UserRole,
} from "../../administration/types/userAdministration.types";

export type CustomerUserRole = Exclude<UserRole, "super_admin">;

export type CustomerUser = AdminUser;

export type CreateCustomerUserRequest = Omit<
    CreateAdminUserRequest,
    "organization_id"
>;
