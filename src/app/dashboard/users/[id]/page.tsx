import { UserDetailClient } from "@/components/users/UserDetailClient";

type UserPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function UserPage({ params }: UserPageProps) {
  const { id } = await params;

  return <UserDetailClient id={id} />;
}
