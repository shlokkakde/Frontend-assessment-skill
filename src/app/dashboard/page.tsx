import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import PeopleIcon from "@mui/icons-material/People";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/PageHeader";

const cards = [
  {
    title: "Users",
    value: "Profiles",
    description: "Search, paginate, and inspect DummyJSON user records.",
    href: "/dashboard/users",
    icon: <PeopleIcon fontSize="large" color="primary" />,
  },
  {
    title: "Products",
    value: "Catalog",
    description: "Browse products with search, categories, pagination, and image details.",
    href: "/dashboard/products",
    icon: <Inventory2Icon fontSize="large" color="secondary" />,
  },
];

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Manage DummyJSON users and products from a responsive MUI admin surface."
      />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
          gap: 2,
        }}
      >
        {cards.map((card) => (
          <Card key={card.href}>
            <CardContent>
              <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                {card.icon}
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="overline" color="text.secondary">
                    {card.value}
                  </Typography>
                  <Typography variant="h5">{card.title}</Typography>
                </Box>
              </Stack>
              <Typography color="text.secondary" sx={{ mt: 2 }}>
                {card.description}
              </Typography>
            </CardContent>
            <CardActions sx={{ px: 2, pb: 2 }}>
              <Button component={Link} href={card.href} endIcon={<ArrowForwardIcon />}>
                Open
              </Button>
            </CardActions>
          </Card>
        ))}
      </Box>
    </>
  );
}
