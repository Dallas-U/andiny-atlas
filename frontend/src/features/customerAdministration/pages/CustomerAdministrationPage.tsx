import {
    useCallback,
    useEffect,
    useState,
    type FormEvent,
} from "react";

import BackButton from "../../../shared/components/BackButton";
import Card from "../../../shared/components/Card";
import LoadingSkeleton from "../../../shared/components/LoadingSkeleton";
import PageHeader from "../../../shared/components/PageHeader";
import { useUiText } from "../../../shared/i18n/useUiText";

import {
    createBranch,
    createDepartment,
    listBranches,
    listDepartments,
} from "../api/customerAdministration.api";

import {
    createCustomerUser,
    listCustomerUsers,
    activateCustomerUser,
    deactivateCustomerUser,
} from "../api/customerUserAdministration.api";

import type {
    Branch,
    Department,
} from "../types/customerAdministration.types";

import type {
    CustomerUser,
    CustomerUserRole,
} from "../types/customerUserAdministration.types";

import { useAuth } from "../../../shared/auth/AuthContext";


function CustomerAdministrationPage() {
    const text = useUiText();
    const { currentUser } = useAuth();

    const organizationId =
        currentUser?.organization_id ?? null;

    const [branches, setBranches] =
        useState<Branch[]>([]);

    const [departments, setDepartments] =
        useState<Department[]>([]);

    const [customerUsers, setCustomerUsers] =
        useState<CustomerUser[]>([]);

    const [selectedBranchId, setSelectedBranchId] =
        useState<string | null>(null);

    const [isLoadingBranches, setIsLoadingBranches] =
        useState(false);

    const [isLoadingDepartments, setIsLoadingDepartments] =
        useState(false);

    const [isLoadingUsers, setIsLoadingUsers] =
        useState(false);

    const [isCreatingBranch, setIsCreatingBranch] =
        useState(false);

    const [isCreatingDepartment, setIsCreatingDepartment] =
        useState(false);

    const [isCreatingUser, setIsCreatingUser] =
        useState(false);

    const [updatingUserId, setUpdatingUserId] =
        useState<string | null>(null);

    const [branchName, setBranchName] =
        useState("");

    const [branchCode, setBranchCode] =
        useState("");

    const [branchCity, setBranchCity] =
        useState("");

    const [branchState, setBranchState] =
        useState("");

    const [departmentName, setDepartmentName] =
        useState("");

    const [departmentCode, setDepartmentCode] =
        useState("");

    const [userFullName, setUserFullName] =
        useState("");

    const [userEmail, setUserEmail] =
        useState("");

    const [userPassword, setUserPassword] =
        useState("");

    const [userRole, setUserRole] =
        useState<CustomerUserRole>("agent");

    const [errorMessage, setErrorMessage] =
        useState<string | null>(null);

    const [successMessage, setSuccessMessage] =
        useState<string | null>(null);


    function clearMessages(): void {
        setErrorMessage(null);
        setSuccessMessage(null);
    }


    const loadBranches = useCallback(async (): Promise<void> => {
        if (!organizationId) {
            setBranches([]);
            return;
        }

        try {
            setIsLoadingBranches(true);
            setErrorMessage(null);

            const result =
                await listBranches(
                    organizationId,
                );

            setBranches(result);
        } catch (error) {
            console.error(
                "Failed to load branches:",
                error,
            );

            setErrorMessage(
                text("Unable to load organization branches."),
            );
        } finally {
            setIsLoadingBranches(false);
        }
    }, [organizationId]);

    async function loadDepartments(
        branchId: string,
    ): Promise<void> {
        try {
            setIsLoadingDepartments(true);
            setErrorMessage(null);

            const result =
                await listDepartments(
                    branchId,
                );

            setDepartments(result);
        } catch (error) {
            console.error(
                "Failed to load departments:",
                error,
            );

            setDepartments([]);

            setErrorMessage(
                text("Unable to load branch departments."),
            );
        } finally {
            setIsLoadingDepartments(false);
        }
    }


    const loadCustomerUsers = useCallback(async (): Promise<void> => {
        if (!organizationId) {
            setCustomerUsers([]);
            return;
        }

        try {
            setIsLoadingUsers(true);
            setErrorMessage(null);

            const result =
                await listCustomerUsers();

            setCustomerUsers(result);
        } catch (error) {
            console.error(
                "Failed to load customer users:",
                error,
            );

            setErrorMessage(
                text("Unable to load customer users."),
            );
        } finally {
            setIsLoadingUsers(false);
        }
    }, [organizationId]);

    useEffect(() => {
        void loadBranches();
    }, [loadBranches]);

    useEffect(() => {
        void loadCustomerUsers();
    }, [loadCustomerUsers]);

    useEffect(() => {
        if (
            selectedBranchId &&
            !branches.some(
                (branch) =>
                    branch.branch_id === selectedBranchId,
            )
        ) {
            setSelectedBranchId(null);
            setDepartments([]);
        }
    }, [branches, selectedBranchId]);


    useEffect(() => {
        if (!selectedBranchId) {
            setDepartments([]);
            return;
        }

        void loadDepartments(
            selectedBranchId,
        );
    }, [selectedBranchId]);


    async function handleCreateBranch(
        event: FormEvent<HTMLFormElement>,
    ): Promise<void> {
        event.preventDefault();

        if (!organizationId) {
            setErrorMessage(
                text("No organization is associated with the current user."),
            );

            return;
        }

        try {
            setIsCreatingBranch(true);
            clearMessages();

            await createBranch({
                organization_id:
                    organizationId,
                name: branchName.trim(),
                code: branchCode.trim(),
                city: branchCity.trim(),
                state: branchState.trim(),
            });

            setBranchName("");
            setBranchCode("");
            setBranchCity("");
            setBranchState("");

            setSuccessMessage(
                text("Branch created successfully."),
            );

            await loadBranches();
        } catch (error) {
            console.error(
                "Failed to create branch:",
                error,
            );

            setErrorMessage(
                text("Unable to create branch."),
            );
        } finally {
            setIsCreatingBranch(false);
        }
    }


    async function handleCreateDepartment(
        event: FormEvent<HTMLFormElement>,
    ): Promise<void> {
        event.preventDefault();

        if (
            !organizationId ||
            !selectedBranchId
        ) {
            setErrorMessage(
                text("Select a branch before creating a department."),
            );

            return;
        }

        try {
            setIsCreatingDepartment(true);
            clearMessages();

            await createDepartment({
                organization_id:
                    organizationId,
                branch_id:
                    selectedBranchId,
                name: departmentName.trim(),
                code: departmentCode.trim(),
            });

            setDepartmentName("");
            setDepartmentCode("");

            setSuccessMessage(
                text("Department created successfully."),
            );

            await loadDepartments(
                selectedBranchId,
            );
        } catch (error) {
            console.error(
                "Failed to create department:",
                error,
            );

            setErrorMessage(
                text("Unable to create department."),
            );
        } finally {
            setIsCreatingDepartment(false);
        }
    }


    async function handleCreateCustomerUser(
        event: FormEvent<HTMLFormElement>,
    ): Promise<void> {
        event.preventDefault();

        if (!organizationId) {
            setErrorMessage(
                "No organization is associated with the current user.",
            );

            return;
        }

        try {
            setIsCreatingUser(true);
            clearMessages();

            await createCustomerUser({
                full_name:
                    userFullName.trim(),
                email:
                    userEmail.trim(),
                password:
                    userPassword,
                role:
                    userRole,
            });

            setUserFullName("");
            setUserEmail("");
            setUserPassword("");
            setUserRole("agent");

            setSuccessMessage(
                text("Customer user created successfully."),
            );

            await loadCustomerUsers();
        } catch (error) {
            console.error(
                "Failed to create customer user:",
                error,
            );

            setErrorMessage(
                text("Unable to create customer user."),
            );
        } finally {
            setIsCreatingUser(false);
        }
    }


    async function handleUserStatusChange(
        user: CustomerUser,
    ): Promise<void> {
        try {
            setUpdatingUserId(user.id);
            clearMessages();

            if (user.is_active) {
                await deactivateCustomerUser(user.id);
            } else {
                await activateCustomerUser(user.id);
            }

            setSuccessMessage(text("User {{name}} was successfully {{state}}.", {
                name: user.full_name,
                state: text(user.is_active ? "deactivated" : "activated"),
            }));

            await loadCustomerUsers();
        } catch (error) {
            console.error(
                "Failed to update customer user status:",
                error,
            );

            setErrorMessage(
                text("Unable to update customer user status."),
            );
        } finally {
            setUpdatingUserId(null);
        }
    }


    if (!organizationId) {
        return (
            <main className="min-h-screen bg-slate-950 px-10 py-8">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-6">
                        <BackButton />
                    </div>

                    <PageHeader
                        title={text("Customer Administration")}
                        description={text("Manage the operational structure and users of a customer organization.")}
                    />

                    <Card className="mt-8 border-red-900">
                        <p className="text-red-400">
                            {text("Organization information is not available for the current user.")}
                        </p>
                    </Card>
                </div>
            </main>
        );
    }


    return (
        <main className="min-h-screen bg-slate-950 px-10 py-8">
            <div className="mx-auto max-w-7xl">

                <div className="mb-6">
                    <BackButton />
                </div>


                <PageHeader
                    title={text("Customer Administration")}
                    description={text("Manage your organization's branches, departments, and authorized users.")}
                />


                {errorMessage && (
                    <div className="mt-6 rounded-xl border border-red-900 bg-red-950/40 px-5 py-4 text-red-300">
                        {errorMessage}
                    </div>
                )}


                {successMessage && (
                    <div className="mt-6 rounded-xl border border-emerald-900 bg-emerald-950/40 px-5 py-4 text-emerald-300">
                        {successMessage}
                    </div>
                )}


                <section className="mt-8">
                    <Card>
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold text-white">
                                {text("Branch Administration")}
                            </h2>

                            <p className="mt-1 text-sm text-slate-400">
                                {text("Create and manage branches within your organization.")}
                            </p>
                        </div>


                        <div className="grid gap-8 lg:grid-cols-2">

                            <div>
                                <h3 className="mb-4 text-lg font-semibold text-white">
                                {text("Organization Branches")}
                                </h3>

                                {isLoadingBranches ? (
                                    <LoadingSkeleton />
                                ) : branches.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-800 p-6 text-sm text-slate-500">
                                        {text("No branches have been created yet.")}
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {branches.map(
                                            (branch) => (
                                                <button
                                                    key={
                                                        branch.branch_id
                                                    }
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedBranchId(
                                                            branch.branch_id,
                                                        )
                                                    }
                                                    className={`w-full rounded-xl border p-4 text-left transition ${selectedBranchId ===
                                                            branch.branch_id
                                                            ? "border-blue-500 bg-slate-900"
                                                            : "border-slate-800 bg-slate-950 hover:border-slate-700"
                                                        }`}
                                                >
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <h4 className="font-semibold text-white">
                                                                {
                                                                    branch.name
                                                                }
                                                            </h4>

                                                            <p className="mt-1 text-sm text-slate-400">
                                                                {
                                                                    branch.code
                                                                }
                                                            </p>

                                                            <p className="mt-1 text-sm text-slate-500">
                                                                {
                                                                    branch.city
                                                                }
                                                                ,{" "}
                                                                {
                                                                    branch.state
                                                                }
                                                            </p>
                                                        </div>

                                                        <StatusBadge
                                                            isActive={
                                                                branch.is_active
                                                            }
                                                        />
                                                    </div>
                                                </button>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>


                            <div>
                                <h3 className="mb-4 text-lg font-semibold text-white">
                                    {text("Create Branch")}
                                </h3>

                                <form
                                    onSubmit={
                                        handleCreateBranch
                                    }
                                    className="space-y-4"
                                >
                                    <TextInput
                                        value={branchName}
                                        onChange={
                                            setBranchName
                                        }
                                        placeholder={text("Branch name")}
                                    />

                                    <TextInput
                                        value={branchCode}
                                        onChange={
                                            setBranchCode
                                        }
                                        placeholder={text("Branch code")}
                                    />

                                    <TextInput
                                        value={branchCity}
                                        onChange={
                                            setBranchCity
                                        }
                                        placeholder={text("City")}
                                    />

                                    <TextInput
                                        value={branchState}
                                        onChange={
                                            setBranchState
                                        }
                                        placeholder={text("State")}
                                    />

                                    <PrimaryButton
                                        type="submit"
                                        disabled={
                                            isCreatingBranch
                                        }
                                    >
                                        {isCreatingBranch
                                            ? text("Creating branch...")
                                            : text("Create branch")}
                                    </PrimaryButton>
                                </form>
                            </div>

                        </div>
                    </Card>
                </section>


                <section className="mt-8">
                    <Card>
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold text-white">
                                {text("Department Administration")}
                            </h2>

                            <p className="mt-1 text-sm text-slate-400">
                                {text("Manage departments within the selected branch.")}
                            </p>
                        </div>


                        {!selectedBranchId ? (
                            <div className="rounded-xl border border-dashed border-slate-800 p-6 text-sm text-slate-500">
                                {text("Select a branch to manage its departments.")}
                            </div>
                        ) : (
                            <div className="grid gap-8 lg:grid-cols-2">

                                <div>
                                    <h3 className="mb-4 text-lg font-semibold text-white">
                                    {text("Branch Departments")}
                                    </h3>

                                    {isLoadingDepartments ? (
                                        <LoadingSkeleton />
                                    ) : departments.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-slate-800 p-6 text-sm text-slate-500">
                                            {text("No departments have been created for this branch.")}
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {departments.map(
                                                (department) => (
                                                    <div
                                                        key={
                                                            department.department_id
                                                        }
                                                        className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                                                    >
                                                        <div className="flex items-start justify-between gap-4">
                                                            <div>
                                                                <h4 className="font-semibold text-white">
                                                                    {
                                                                        department.name
                                                                    }
                                                                </h4>

                                                                <p className="mt-1 text-sm text-slate-400">
                                                                    {
                                                                        department.code
                                                                    }
                                                                </p>
                                                            </div>

                                                            <StatusBadge
                                                                isActive={
                                                                    department.is_active
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    )}
                                </div>


                                <div>
                                    <h3 className="mb-4 text-lg font-semibold text-white">
                                        {text("Create Department")}
                                    </h3>

                                    <form
                                        onSubmit={
                                            handleCreateDepartment
                                        }
                                        className="space-y-4"
                                    >
                                        <TextInput
                                            value={
                                                departmentName
                                            }
                                            onChange={
                                                setDepartmentName
                                            }
                                            placeholder={text("Department name")}
                                        />

                                        <TextInput
                                            value={
                                                departmentCode
                                            }
                                            onChange={
                                                setDepartmentCode
                                            }
                                            placeholder={text("Department code")}
                                        />

                                        <PrimaryButton
                                            type="submit"
                                            disabled={
                                                isCreatingDepartment
                                            }
                                        >
                                            {isCreatingDepartment
                                            ? text("Creating department...")
                                            : text("Create department")}
                                        </PrimaryButton>
                                    </form>
                                </div>

                            </div>
                        )}
                    </Card>
                </section>


                <section className="mt-8">
                    <Card>
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold text-white">
                                {text("Tenant User Administration")}
                            </h2>

                            <p className="mt-1 text-sm text-slate-400">
                                {text("Create and manage authorized users within your organization.")}
                            </p>
                        </div>


                        <div className="grid gap-8 lg:grid-cols-2">

                            <div>
                                <h3 className="mb-4 text-lg font-semibold text-white">
                                    {text("Customer Users")}
                                </h3>

                                {isLoadingUsers ? (
                                    <LoadingSkeleton />
                                ) : customerUsers.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-800 p-6 text-sm text-slate-500">
                                        No customer users have been created
                                        yet.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {customerUsers.map(
                                            (user) => (
                                                <div
                                                    key={user.id}
                                                    className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                                                >
                                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                                        <div>
                                                            <h4 className="font-semibold text-white">
                                                                {
                                                                    user.full_name
                                                                }
                                                            </h4>

                                                            <p className="mt-1 text-sm text-slate-400">
                                                                {
                                                                    user.email
                                                                }
                                                            </p>

                                                            <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                                                                {
                                                                    user.role
                                                                }
                                                            </p>

                                                            <div className="mt-3">
                                                                <StatusBadge
                                                                    isActive={
                                                                        user.is_active
                                                                    }
                                                                />
                                                            </div>
                                                        </div>


                                                        <button
                                                            type="button"
                                                            disabled={
                                                                updatingUserId ===
                                                                user.id
                                                            }
                                                            onClick={() =>
                                                                void handleUserStatusChange(
                                                                    user,
                                                                )
                                                            }
                                                            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {updatingUserId ===
                                                                user.id
                                                                ? text("Updating...")
                                                                : user.is_active
                                                                    ? text("Deactivate")
                                                                    : text("Activate")}
                                                        </button>
                                                    </div>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>


                            <div>
                                <h3 className="mb-4 text-lg font-semibold text-white">
                                    Create Customer User
                                </h3>

                                <form
                                    onSubmit={
                                        handleCreateCustomerUser
                                    }
                                    className="space-y-4"
                                >
                                    <TextInput
                                        value={userFullName}
                                        onChange={
                                            setUserFullName
                                        }
                                        placeholder={text("Full name")}
                                    />

                                    <TextInput
                                        value={userEmail}
                                        onChange={
                                            setUserEmail
                                        }
                                        placeholder={text("Email address")}
                                        type="email"
                                    />

                                    <TextInput
                                        value={userPassword}
                                        onChange={
                                            setUserPassword
                                        }
                                        placeholder={text("Temporary password")}
                                        type="password"
                                    />

                                    <select
                                        value={userRole}
                                        onChange={(event) =>
                                            setUserRole(
                                                event.target.value as CustomerUserRole,
                                            )
                                        }
                                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
                                    >
                                        <option value="agent">
                                            Agent
                                        </option>

                                        <option value="supervisor">
                                            Supervisor
                                        </option>

                                        <option value="admin">
                                            Administrator
                                        </option>
                                    </select>

                                    <p className="text-xs text-slate-500">
                                        Super Admin is a platform-level role
                                        and cannot be created within a
                                        customer organization.
                                    </p>

                                    <PrimaryButton
                                        type="submit"
                                        disabled={
                                            isCreatingUser
                                        }
                                    >
                                        {isCreatingUser
                                            ? text("Creating user...")
                                            : text("Create customer user")}
                                    </PrimaryButton>
                                </form>
                            </div>

                        </div>
                    </Card>
                </section>

            </div>
        </main>
    );
}


interface TextInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    type?: string;
}


function TextInput({
    value,
    onChange,
    placeholder,
    type = "text",
}: TextInputProps) {
    return (
        <input
            type={type}
            value={value}
            onChange={(event) =>
                onChange(event.target.value)
            }
            placeholder={placeholder}
            required
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-blue-500"
        />
    );
}


interface PrimaryButtonProps {
    children: string;
    type: "submit";
    disabled: boolean;
}


function PrimaryButton({
    children,
    type,
    disabled,
}: PrimaryButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled}
            className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
            {children}
        </button>
    );
}


function StatusBadge({
    isActive,
}: {
    isActive: boolean;
}) {
    const text = useUiText();
    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${isActive
                    ? "bg-emerald-950 text-emerald-400"
                    : "bg-slate-800 text-slate-400"
                }`}
        >
            {isActive ? text("Active") : text("Inactive")}
        </span>
    );
}


export default CustomerAdministrationPage;
