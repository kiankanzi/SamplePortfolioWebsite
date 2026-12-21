import { requireAdmin } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { listUsers } from "@/services/admin";
import { formatDate } from "@/lib/format";
import { Badge, Empty, FilterBar, PageHeader, Pager, StatusBadge, Table, Td, Th, inputClass, qs, selectClass } from "@/features/admin/ui";
import { UserControls } from "@/features/admin/user-controls";

export const metadata = { title: "Users" };
export const instant = false;

const ROLES = { CUSTOMER: "Client", STAFF: "Staff", ADMIN: "Admin" };

export default async function UsersPage({ searchParams }) {
  const me = await requireAdmin("users:read");
  const sp = await searchParams;
  const q = String(sp.q ?? "").slice(0, 100);
  const role = ROLES[sp.role] ? sp.role : "";
  const data = await listUsers({ q, role, page: sp.page });
  const canWrite = can(me, "users:write");
  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Users"
        description={
          canWrite
            ? "Clients and staff. Suspending an account or changing its role signs it out everywhere."
            : "Clients and staff. Only administrators can change roles or suspend accounts."
        }
      />
      <FilterBar>
        <label className="grid gap-1 text-xs text-muted">
          Search
          <input name="q" defaultValue={q} placeholder="Name or email" className={`${inputClass} w-64`} />
        </label>
        <label className="grid gap-1 text-xs text-muted">
          Role
          <select name="role" defaultValue={role} className={selectClass}>
            <option value="">Any role</option>
            {Object.entries(ROLES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </FilterBar>
      {data.rows.length ? (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th>Orders</Th>
              <Th>Joined</Th>
              <Th>Last sign-in</Th>
              {canWrite && <Th className="text-right">Manage</Th>}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((u) => (
              <tr key={u.id} className="hover:bg-surface">
                <Td>
                  <span className="block">{u.name}</span>
                  <span className="text-xs text-muted">
                    {u.email}
                    {u.isDemo && " · demo"}
                  </span>
                </Td>
                <Td>
                  <Badge tone={u.role === "CUSTOMER" ? "muted" : "gold"}>{ROLES[u.role]}</Badge>
                </Td>
                <Td>
                  <StatusBadge value={u.status} />
                </Td>
                <Td className="num">{u._count.orders}</Td>
                <Td className="whitespace-nowrap text-xs text-ivory-dim">{formatDate(u.createdAt)}</Td>
                <Td className="whitespace-nowrap text-xs text-ivory-dim">{u.lastLoginAt ? formatDate(u.lastLoginAt) : "—"}</Td>
                {canWrite && (
                  <Td className="text-right">
                    <UserControls user={{ id: u.id, name: u.name, role: u.role, status: u.status }} self={u.id === me.id} />
                  </Td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No users match.</Empty>
      )}
      <Pager {...data} href={(page) => `/admin/users${qs({ q, role, page })}`} />
    </>
  );
}
