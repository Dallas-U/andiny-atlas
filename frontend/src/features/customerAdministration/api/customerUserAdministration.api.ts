import {
    activateUser,
    createUser,
    deactivateUser,
    listUsers,
} from "../../administration/api/userAdministration.api";

import type {
    AdminUserListResponse,
} from "../../administration/types/userAdministration.types";

import type {
    CreateCustomerUserRequest,
    CustomerUser,
} from "../types/customerUserAdministration.types";


export async function listCustomerUsers(): Promise<CustomerUser[]> {
    const firstPage: AdminUserListResponse = await listUsers(1, 100);

    const users: CustomerUser[] = [...firstPage.users];

    for (let page = 2; page <= firstPage.total_pages; page += 1) {
        const result = await listUsers(page, 100);
        users.push(...result.users);
    }

    return users;
}


export async function createCustomerUser(
    request: CreateCustomerUserRequest,
): Promise<CustomerUser> {
    return createUser(request);
}


export async function activateCustomerUser(
    userId: string,
): Promise<CustomerUser> {
    return activateUser(userId);
}


export async function deactivateCustomerUser(
    userId: string,
): Promise<CustomerUser> {
    return deactivateUser(userId);
}
