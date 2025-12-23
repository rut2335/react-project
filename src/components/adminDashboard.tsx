import { Box, Button } from "@mui/material";
import { useAuth } from "../context/authContext";
import { Outlet } from "react-router-dom";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
    const context = useAuth();
    const user = context?.user;

    if (!user) {
        return <div>Please log in to view the dashboard.</div>;
    }
    const navigate = useNavigate();

    return (
        <>
            <h1 style={{ marginLeft: 100 }}>ברוך הבא ל {user.name}</h1>
            <h2 style={{ marginLeft: 100 }}>מנהל</h2>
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

                <Button variant="contained" color="primary" onClick={() => { navigate('users'); }}>
                    ניהול משתמשים
                </Button>

                <Button variant="contained" color="primary" onClick={() => { navigate('statusPriority'); }}>
                    הוספת סטטוס/עדיפות
                </Button>
            </Box>

            <Outlet />
        </>
    );


}
export default AdminDashboard;