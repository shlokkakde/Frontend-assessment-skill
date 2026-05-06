"use client";

import ClearIcon from "@mui/icons-material/Clear";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import InputLabel from "@mui/material/InputLabel";
import LinearProgress from "@mui/material/LinearProgress";
import Pagination from "@mui/material/Pagination";
import Paper from "@mui/material/Paper";
import Select, { type SelectChangeEvent } from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { UserMobileCard } from "@/components/users/UserMobileCard";
import { UsersTable } from "@/components/users/UsersTable";
import { useUsersStore } from "@/store/usersStore";

export function UsersClient() {
  const users = useUsersStore((state) => state.users);
  const total = useUsersStore((state) => state.total);
  const page = useUsersStore((state) => state.page);
  const limit = useUsersStore((state) => state.limit);
  const search = useUsersStore((state) => state.search);
  const loading = useUsersStore((state) => state.loading);
  const error = useUsersStore((state) => state.error);
  const fetchUsers = useUsersStore((state) => state.fetchUsers);
  const [query, setQuery] = useState(search);

  useEffect(() => {
    void fetchUsers({ page: 1, limit: 10, search: "" });
  }, [fetchUsers]);

  useEffect(() => {
    setQuery(search);
  }, [search]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [limit, total]);

  const runSearch = useCallback(() => {
    void fetchUsers({ page: 1, limit, search: query });
  }, [fetchUsers, limit, query]);

  const handleSearchSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      runSearch();
    },
    [runSearch],
  );

  const handleClear = useCallback(() => {
    setQuery("");
    void fetchUsers({ page: 1, limit, search: "" });
  }, [fetchUsers, limit]);

  const handlePageChange = useCallback(
    (_event: unknown, value: number) => {
      void fetchUsers({ page: value, limit, search });
    },
    [fetchUsers, limit, search],
  );

  const handleLimitChange = useCallback(
    (event: SelectChangeEvent<number>) => {
      const nextLimit = Number(event.target.value);
      void fetchUsers({ page: 1, limit: nextLimit, search });
    },
    [fetchUsers, search],
  );

  const handleRefresh = useCallback(() => {
    void fetchUsers({ page, limit, search, force: true });
  }, [fetchUsers, limit, page, search]);

  return (
    <>
      <PageHeader
        title="Users"
        subtitle={`${total} records${search ? ` matching "${search}"` : ""}`}
        action={
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={loading}
          >
            Refresh
          </Button>
        }
      />

      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          border: 1,
          borderColor: "divider",
        }}
      >
        <Box
          component="form"
          onSubmit={handleSearchSubmit}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "minmax(280px, 1fr) auto auto" },
            gap: 1.5,
            alignItems: "center",
          }}
        >
          <TextField
            label="Search users"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            fullWidth
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: query ? (
                  <InputAdornment position="end">
                    <IconButton aria-label="Clear search" edge="end" size="small" onClick={handleClear}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
          />
          <FormControl size="small" sx={{ minWidth: { xs: "100%", md: 132 } }}>
            <InputLabel id="users-limit-label">Rows</InputLabel>
            <Select
              labelId="users-limit-label"
              value={limit}
              label="Rows"
              onChange={handleLimitChange}
              native
            >
              {[5, 10, 20].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </FormControl>
          <Button
            type="button"
            variant="contained"
            startIcon={<SearchIcon />}
            disabled={loading}
            onClick={runSearch}
          >
            Search
          </Button>
        </Box>
        {loading ? <LinearProgress sx={{ mt: 2 }} /> : null}
      </Paper>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {!loading && users.length === 0 ? (
        <Alert severity="info">No users found.</Alert>
      ) : (
        <>
          <UsersTable users={users} />
          <Stack spacing={1.5} sx={{ display: { xs: "flex", md: "none" } }}>
            {users.map((user) => (
              <UserMobileCard key={user.id} user={user} />
            ))}
          </Stack>
        </>
      )}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          mt: 3,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Page {page} of {totalPages}
        </Typography>
        <Pagination
          count={totalPages}
          page={Math.min(page, totalPages)}
          onChange={handlePageChange}
          color="primary"
          disabled={loading}
          siblingCount={0}
          boundaryCount={1}
        />
      </Stack>
    </>
  );
}
