import { requireAuth } from '@crm/auth';
import { connectDB, User } from '@crm/db-core';

/** The signed-in user's own account. Takes no id, so another account cannot be asked for. */
export async function getOwnAccountData() {
  const { id } = await requireAuth();
  await connectDB();

  const user = await User.findById(id)
    .populate({
      path: 'roleIds',
      select: 'key name description',
    })
    .lean()
    .exec();

  if (!user) return null;

  const roles = (user.roleIds ?? []) as unknown as Array<{
    _id: { toString(): string };
    key: string;
    name: string;
    description?: string;
  }>;

  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    isActive: Boolean(user.isActive),
    roles: roles.map((r) => ({
      id: String(r._id),
      key: r.key,
      name: r.name,
      description: r.description,
    })),
    directPermissionKeys: user.directPermissionKeys ?? [],
  };
}
