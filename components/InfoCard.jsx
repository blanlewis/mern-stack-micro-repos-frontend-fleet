import Card from "@mui/material/Card";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export default function InfoCard({ icon: Icon, title, value, children }) {
  return (
    <Card variant="outlined" sx={{ p: 1.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "text.secondary" }}>
        <Icon fontSize="small" color="primary" />
        <Typography variant="body2" component="h3">
          {title}
        </Typography>
      </Box>
      {value && (
        <Typography variant="h6" component="p" sx={{ mt: 0.5, lineHeight: 1.3 }}>
          {value}
        </Typography>
      )}
      {children}
    </Card>
  );
}
