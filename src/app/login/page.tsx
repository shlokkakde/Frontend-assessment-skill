"use client";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LoginIcon from "@mui/icons-material/Login";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { getSession, signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";

export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [username, setUsername] = useState("emilys");
  const [password, setPassword] = useState("emilyspass");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/dashboard");
    }
  }, [router, status]);

  const handleLogin = useCallback(async () => {
    setError(null);
    setLoading(true);

    const result = await signIn("dummyjson", {
      username,
      password,
      redirect: false,
    });

    if (!result?.ok) {
      setLoading(false);
      setError("Invalid username or password.");
      return;
    }

    const session = await getSession();
    setAuth(session?.accessToken ?? null, {
      id: session?.user?.id,
      name: session?.user?.name,
      email: session?.user?.email,
      image: session?.user?.image,
      username: session?.user?.username,
    });

    window.location.assign("/dashboard");
  }, [password, setAuth, username]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void handleLogin();
    },
    [handleLogin],
  );

  return (
    <Box
      component="main"
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        bgcolor: "background.default",
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          component="section"
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            border: 1,
            borderColor: "divider",
          }}
        >
          <Stack spacing={3} sx={{ alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "primary.main", width: 56, height: 56 }}>
              <LockOutlinedIcon />
            </Avatar>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h4" component="h1" sx={{ fontSize: { xs: 28, sm: 34 } }}>
                Admin Login
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Use your DummyJSON account to access the dashboard.
              </Typography>
            </Box>
          </Stack>

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 4 }}>
            <Stack spacing={2.5}>
              {error ? <Alert severity="error">{error}</Alert> : null}
              <TextField
                label="Username"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
                fullWidth
              />
              <TextField
                label="Password"
                name="password"
                autoComplete="current-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                fullWidth
              />
              <Button
                type="button"
                variant="contained"
                size="large"
                startIcon={loading ? <CircularProgress color="inherit" size={18} /> : <LoginIcon />}
                disabled={loading}
                onClick={() => {
                  void handleLogin();
                }}
              >
                {loading ? "Signing in" : "Sign in"}
              </Button>
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
                Demo: emilys / emilyspass
              </Typography>
            </Stack>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
