import { Box, Button } from "@mui/material";
import { useAuth } from "../context/authContext";
import { Outlet, useNavigate } from "react-router";

const CustomerDashboard = () => {

    const context = useAuth();
    if (!context?.user) {
        return <div>Please log in to view the dashboard.</div>;
    }
    const user = context.user;
    const navigate = useNavigate();
    return (
        <>

            <h1 style={{ marginLeft: 100 }}>ברוך הבא ל {user.name}</h1>
            <Box sx={{ display: 'flex', gap: 2, padding: 10, paddingBottom: 0 }}>
                <Button variant="contained" color="primary" onClick={() => navigate('tickets')}>
                    לצפייה בפניות שלי
                </Button>
                <Button variant="contained" color="primary" onClick={() => navigate('tickets/new')}>
                    יצירת פנייה חדשה
                </Button>
                <Button variant="contained" color="primary" onClick={() => {
                    context.logout();
                    navigate('/login');
                }}>
                    יציאה מהמערכת
                </Button>
            </Box>
            <Outlet />

        </>

    )


}
export default CustomerDashboard;