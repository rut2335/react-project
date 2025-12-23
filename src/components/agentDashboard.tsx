import { Box, Button } from "@mui/material";
import { useAuth } from "../context/authContext";
import { Outlet, useNavigate } from "react-router-dom";

function AgentDashboard() {

    const context = useAuth();
    const user = context?.user;
    const navigate = useNavigate();
    if (!user) {
        return <div>Please log in to view the dashboard.</div>;
    }

    return (
        <>
            <h1 style={{ marginLeft: 100 }}>ברוך הבא ל {user.name}</h1>
            <h2 style={{ marginLeft: 100 }}>Agent</h2>
            <Box sx={{ display: 'flex', gap: 2, padding: 10, paddingBottom: 0 }}>

                <Button variant="contained" color="primary" onClick={() => navigate('tickets')}>
                    לצפייה בכל הפניות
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
export default AgentDashboard;