"use client";

import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { memo } from "react";
import type { User } from "@/types/dummyjson";

type UsersTableProps = {
  users: User[];
};

export const UsersTable = memo(function UsersTable({ users }: UsersTableProps) {
  return (
    <TableContainer
      component={Paper}
      elevation={0}
      sx={{
        display: { xs: "none", md: "block" },
        border: 1,
        borderColor: "divider",
        overflowX: "auto",
      }}
    >
      <Table sx={{ minWidth: 960 }} aria-label="Users table">
        <TableHead>
          <TableRow>
            <TableCell>User</TableCell>
            <TableCell>Gender</TableCell>
            <TableCell>Phone</TableCell>
            <TableCell>Company</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} hover>
              <TableCell>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 260 }}>
                  <Avatar src={user.image} alt={`${user.firstName} ${user.lastName}`} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>
                      {user.firstName} {user.lastName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {user.email}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                <Chip label={user.gender} size="small" />
              </TableCell>
              <TableCell>{user.phone}</TableCell>
              <TableCell>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {user.company?.name ?? "N/A"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {user.company?.title ?? "N/A"}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Button
                  component={Link}
                  href={`/dashboard/users/${user.id}`}
                  size="small"
                  endIcon={<ArrowForwardIcon />}
                >
                  View
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
});
