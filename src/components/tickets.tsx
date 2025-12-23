import type { TicketResponse } from "../model/tickets";
import { Box, Button, IconButton, Tooltip } from "@mui/material";
import { useTickets } from "../context/ticketContext";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import Swal from "sweetalert2";
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useEffect, useState, useMemo } from "react";
import type { PriorityAndStatus } from "../model/prioritiesAndStatus";
import { getPriorities, getStatuses } from "../services/priorityAndStatus";
import { getUser } from "../services/users-service";
import type { User } from "../model/user";

const Tickets = () => {

    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const isAgent = user?.role === 'agent';

    const { tickets, loading, removeTicket, updateTicketContext } = useTickets();
    const navigate = useNavigate();

    const [priority, setPriority] = useState<PriorityAndStatus[]>([]);
    const [status, setStatus] = useState<PriorityAndStatus[]>([]);
    const [agent, setAgent] = useState<User[]>([]);

    const sortedTickets = useMemo(() => {
        return [...tickets].sort((a, b) => a.id - b.id);
    }, [tickets]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [pRes, sRes] = await Promise.all([getPriorities(), getStatuses()]);
                setPriority(pRes.data);
                setStatus(sRes.data);

                if (isAdmin) {
                    const uRes = await getUser();
                    setAgent(uRes.data.filter((u: User) => u.role === 'agent'));
                }
            } catch (e) {
                console.error(e);
            }
        };

        fetchData();
    }, [isAdmin]);

    const deleteTicket = (ticketId: number) => {
        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await removeTicket(ticketId);
                    Swal.fire({
                        title: "Deleted!",
                        text: "Your ticket has been deleted.",
                        icon: "success"
                    });
                } catch (error) {
                    console.error(error);
                    Swal.fire("Error", "Failed to delete ticket", "error");
                }
            }
        });
    }

    const updateTicket = (ticketId: number) => {
        const statusOptionsHtml = status.map(s =>
            `<option value="${s.id}">${s.name}</option>`
        ).join('');

        const priorityOptionsHtml = priority.map(p =>
            `<option value="${p.id}">${p.name}</option>`
        ).join('');

        const selectStyle = `display: block; width: 100%; padding: 12px 15px; font-size: 16px; margin-bottom: 20px; border-radius: 8px; border: 1px solid #ced4da; box-sizing: border-box;`;
        const labelStyle = `display: block; margin-bottom: 8px; font-weight: 600; text-align: right;`;
        
        let adminHtml = '';
        if (isAdmin) {
            const agentOptionsHtml = agent.map(a =>
                `<option value="${a.id}">${a.name}</option>`
            ).join('');

            adminHtml = `<label for="assignedTo" style="${labelStyle}">סוכן מטפל</label>
                <select id="assignedTo" style="${selectStyle}">
                    <option value="" disabled selected>בחר סוכן</option>
                    ${agentOptionsHtml}
                </select>`;
        }

        Swal.fire({
            title: "Update Ticket",
            width: 600,
            padding: '2em',
            html: `
            <div style="text-align: right; direction: rtl; padding: 10px;">
                <label for="statusId" style="${labelStyle}">סטטוס</label>
                <select id="statusId" style="${selectStyle}">
                    <option value="" disabled selected>בחר סטטוס</option>
                    ${statusOptionsHtml}
                </select>

                <label for="priorityId" style="${labelStyle}">עדיפות</label>
                <select id="priorityId" style="${selectStyle}">
                    <option value="" disabled selected>בחר עדיפות</option>
                    ${priorityOptionsHtml}
                </select>

                ${adminHtml}
            </div>
            `,
            showCancelButton: true,
            confirmButtonText: "Update",
            showLoaderOnConfirm: true,
            preConfirm: async () => {
                const statusEl = document.getElementById('statusId') as HTMLSelectElement;
                const priorityEl = document.getElementById('priorityId') as HTMLSelectElement;
                const assignedToEl = document.getElementById('assignedTo') as HTMLSelectElement;

                const updated: Partial<TicketResponse> = {};

                if (statusEl?.value) {
                    const val = Number(statusEl.value);
                    updated.status_id = val;
                    updated.status_name = status.find(s => s.id === val)?.name;
                }

                if (priorityEl?.value) {
                    const val = Number(priorityEl.value);
                    updated.priority_id = val;
                    updated.priority_name = priority.find(p => p.id === val)?.name;
                }

                if (assignedToEl?.value) {
                    updated.assigned_to = Number(assignedToEl.value);
                }

                if (Object.keys(updated).length === 0) {
                    Swal.showValidationMessage('נא לבחור לפחות שדה אחד לעדכון');
                    return false;
                }

                try {
                    await updateTicketContext(ticketId, updated);
                    return true;
                } catch (error) {
                    Swal.showValidationMessage(`Update failed: ${error}`);
                    return false;
                }
            }
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: "Updated!",
                    text: "The ticket has been updated successfully.",
                    icon: "success"
                });
            }
        });
    }

    if (loading) {
        return <div>Loading customer data...</div>;
    }

    return (
        <Box sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 4,
            padding: 10,
            justifyContent: 'flex-start'
        }}>
            {sortedTickets.map((ticket: TicketResponse) => (
                <Box key={ticket.id}
                    sx={{
                        border: '1px solid #e0e0e0',
                        borderRadius: '12px',
                        padding: '25px',
                        width: '300px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        bgcolor: 'background.paper',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: '0.3s',
                        '&:hover': {
                            transform: 'translateY(-5px)',
                            boxShadow: '0 8px 16px rgba(0,0,0,0.2)'
                        }
                    }}
                >
                    <h3 style={{ margin: '0 0 15px 0', color: '#1976d2', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
                        #{ticket.id} {ticket.subject}
                    </h3>

                    <div style={{ fontSize: '0.9rem', color: '#333', lineHeight: '1.6', flexGrow: 1 }}>
                        <p style={{ margin: '4px 0' }}><strong>Description:</strong> {ticket.description}</p>
                        <p style={{ margin: '4px 0' }}><strong>Status:</strong> {ticket.status_name}</p>
                        <p style={{ margin: '4px 0' }}><strong>Priority:</strong> {ticket.priority_name}</p>
                        <p style={{ margin: '4px 0' }}><strong>Assigned To:</strong> {ticket.assigned_to}</p>
                        <p style={{ margin: '4px 0' }}><strong>Created By:</strong> {ticket.created_by}</p>
                        <p style={{ margin: '4px 0' }}><strong>Created At:</strong> {ticket.created_at}</p>
                    </div>

                    {(isAdmin || isAgent) && (
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginTop: '15px',
                            width: '100%'
                        }}>
                            <Tooltip title="עדכן פניה">
                                <IconButton
                                    onClick={() => updateTicket(ticket.id)}
                                    size="small"
                                    sx={{
                                        backgroundColor: '#e3f2fd',
                                        color: '#1976d2',
                                        border: '1px solid #bbdefb',
                                        '&:hover': { backgroundColor: '#bbdefb' }
                                    }}
                                >
                                    <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            {isAdmin && (
                                <Tooltip title="מחק פניה">
                                    <IconButton
                                        onClick={() => deleteTicket(ticket.id)}
                                        size="small"
                                        sx={{
                                            backgroundColor: '#ffebee',
                                            color: '#d32f2f',
                                            border: '1px solid #ffcdd2',
                                            '&:hover': { backgroundColor: '#ffcdd2' }
                                        }}
                                    >
                                        <DeleteOutlineIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}
                        </Box>
                    )}
                    <Button 
                        variant="contained" 
                        color="primary" 
                        sx={{ marginTop: '15px' }} 
                        onClick={() => navigate(`${ticket.id}`)}
                    >
                        ראה תגובות
                    </Button>
                </Box>
            ))}
        </Box>
    );
}

export default Tickets;