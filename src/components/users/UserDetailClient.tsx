"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BusinessIcon from "@mui/icons-material/Business";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import SchoolIcon from "@mui/icons-material/School";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useEffect } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { useUsersStore } from "@/store/usersStore";

type UserDetailClientProps = {
  id: string;
};

function DetailRow({
  label,
  value,
  icon,
}: {
  label: string;
  value?: string | number | null;
  icon?: React.ReactNode;
}) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ minWidth: 0, alignItems: "flex-start" }}>
      {icon ? <Box sx={{ color: "text.secondary", mt: 0.25 }}>{icon}</Box> : null}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="body1" sx={{ overflowWrap: "anywhere" }}>
          {value ?? "N/A"}
        </Typography>
      </Box>
    </Stack>
  );
}

export function UserDetailClient({ id }: UserDetailClientProps) {
  const user = useUsersStore((state) => state.selectedUser);
  const loading = useUsersStore((state) => state.detailLoading);
  const error = useUsersStore((state) => state.error);
  const fetchUserById = useUsersStore((state) => state.fetchUserById);

  useEffect(() => {
    void fetchUserById(id);
  }, [fetchUserById, id]);

  if (loading && !user) {
    return (
      <Stack sx={{ minHeight: 360, alignItems: "center", justifyContent: "center" }}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <>
      <PageHeader
        title={user ? `${user.firstName} ${user.lastName}` : "User details"}
        subtitle={user?.email}
        action={
          <Button component={Link} href="/dashboard/users" startIcon={<ArrowBackIcon />}>
            Back to Users
          </Button>
        }
      />

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {user ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "320px minmax(0, 1fr)" },
            gap: 2,
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 3,
              border: 1,
              borderColor: "divider",
              alignSelf: "start",
            }}
          >
            <Stack spacing={2.25} sx={{ alignItems: "center", textAlign: "center" }}>
              <Avatar
                src={user.image}
                alt={`${user.firstName} ${user.lastName}`}
                sx={{ width: 112, height: 112 }}
              />
              <Box>
                <Typography variant="h5">
                  {user.firstName} {user.maidenName ? `${user.maidenName} ` : ""}
                  {user.lastName}
                </Typography>
                <Typography color="text.secondary">@{user.username}</Typography>
              </Box>
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{ flexWrap: "wrap", justifyContent: "center" }}
              >
                <Chip label={user.gender} />
                <Chip label={`${user.age} years`} color="primary" variant="outlined" />
                {user.role ? <Chip label={user.role} color="secondary" variant="outlined" /> : null}
              </Stack>
            </Stack>
          </Paper>

          <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: "divider" }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Profile
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                gap: 2.5,
              }}
            >
              <DetailRow label="Email" value={user.email} icon={<EmailIcon fontSize="small" />} />
              <DetailRow label="Phone" value={user.phone} icon={<PhoneIcon fontSize="small" />} />
              <DetailRow
                label="University"
                value={user.university}
                icon={<SchoolIcon fontSize="small" />}
              />
              <DetailRow
                label="Company"
                value={user.company?.name}
                icon={<BusinessIcon fontSize="small" />}
              />
              <DetailRow label="Department" value={user.company?.department} />
              <DetailRow label="Title" value={user.company?.title} />
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 2 }}>
              Address
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                gap: 2.5,
              }}
            >
              <DetailRow label="Street" value={user.address?.address} />
              <DetailRow label="City" value={user.address?.city} />
              <DetailRow label="State" value={user.address?.state} />
              <DetailRow label="Country" value={user.address?.country} />
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 2 }}>
              Physical Details
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
                gap: 2.5,
              }}
            >
              <DetailRow label="Height" value={user.height ? `${user.height} cm` : null} />
              <DetailRow label="Weight" value={user.weight ? `${user.weight} kg` : null} />
              <DetailRow label="Blood group" value={user.bloodGroup} />
              <DetailRow label="Eye color" value={user.eyeColor} />
            </Box>
          </Paper>
        </Box>
      ) : null}
    </>
  );
}
