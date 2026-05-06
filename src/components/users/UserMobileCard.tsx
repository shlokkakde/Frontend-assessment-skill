"use client";

import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { memo } from "react";
import type { User } from "@/types/dummyjson";

type UserMobileCardProps = {
  user: User;
};

export const UserMobileCard = memo(function UserMobileCard({ user }: UserMobileCardProps) {
  return (
    <Card sx={{ display: { xs: "block", md: "none" } }}>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <Avatar src={user.image} alt={`${user.firstName} ${user.lastName}`} />
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Typography variant="subtitle1" noWrap>
                {user.firstName} {user.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {user.email}
              </Typography>
            </Box>
            <Chip label={user.gender} size="small" />
          </Stack>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr",
              gap: 1,
              color: "text.secondary",
            }}
          >
            <Typography variant="body2">Phone: {user.phone}</Typography>
            <Typography variant="body2">Company: {user.company?.name ?? "N/A"}</Typography>
          </Box>
          <Button
            component={Link}
            href={`/dashboard/users/${user.id}`}
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
            fullWidth
          >
            View user
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
});
