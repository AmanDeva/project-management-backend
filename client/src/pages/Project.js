import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import io from 'socket.io-client';
import TaskModal from '../components/TaskModal';

const Project = () => {
    const { projectId } = useParams();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [taskFormData, setTaskFormData] = useState({
        title: '',
        description: '',
    });
    const [boardFormData, setBoardFormData] = useState({
        name: '',
    });
    const [selectedBoard, setSelectedBoard] = useState('');
    const [selectedTask, setSelectedTask] = useState(null);

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const res = await axios.get(`https://project-management-backend-95eo.onrender.com/api/projects/${projectId}`);
                setProject(res.data);
                if (res.data.boards.length > 0) {
                    setSelectedBoard(res.data.boards[0]._id);
                }
                setLoading(false);
            } catch (err) {
                console.error(err);
            }
        };

        const token = localStorage.getItem('token');
        if (token) {
            axios.defaults.headers.common['x-auth-token'] = token;
            fetchProject();
        }
    }, [projectId]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const socket = io('https://project-management-backend-95eo.onrender.com', {
                auth: { token }
            });

            socket.emit('joinProject', projectId);

            socket.on('taskCreated', (task) => {
                setProject((prevProject) => {
                    const updatedBoards = prevProject.boards.map((board) => {
                        if (board._id === task.boardId) {
                            return { ...board, tasks: [...board.tasks, task] };
                        }
                        return board;
                    });
                    return { ...prevProject, boards: updatedBoards };
                });
            });

            socket.on('taskUpdated', (updatedTask) => {
                setProject((prevProject) => {
                    const updatedBoards = prevProject.boards.map((board) => {
                        const updatedTasks = board.tasks.map((task) => {
                            if (task._id === updatedTask._id) {
                                return updatedTask;
                            }
                            return task;
                        });
                        return { ...board, tasks: updatedTasks };
                    });
                    return { ...prevProject, boards: updatedBoards };
                });
            });

            socket.on('taskDeleted', (deletedTaskId) => {
                setProject((prevProject) => {
                    const updatedBoards = prevProject.boards.map((board) => {
                        const updatedTasks = board.tasks.filter(
                            (task) => task._id !== deletedTaskId
                        );
                        return { ...board, tasks: updatedTasks };
                    });
                    return { ...prevProject, boards: updatedBoards };
                });
            });

            socket.on('boardCreated', (board) => {
                setProject((prevProject) => ({
                    ...prevProject,
                    boards: [...prevProject.boards, board],
                }));
            });

            return () => {
                socket.emit('leaveProject', projectId);
                socket.disconnect();
            };
        }
    }, [projectId]);

    const onTaskChange = (e) =>
        setTaskFormData({ ...taskFormData, [e.target.name]: e.target.value });

    const onBoardChange = (e) =>
        setBoardFormData({ ...boardFormData, [e.target.name]: e.target.value });

    const onTaskSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('https://project-management-backend-95eo.onrender.com/api/tasks', {
                ...taskFormData,
                projectId,
                boardId: selectedBoard,
            });
            setTaskFormData({ title: '', description: '' });
        } catch (err) {
            console.error(err.response.data);
        }
    };

    const onBoardSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('https://project-management-backend-95eo.onrender.com/api/boards', {
                ...boardFormData,
                projectId,
            });
            setBoardFormData({ name: '' });
        } catch (err) {
            console.error(err.response.data);
        }
    };

    const deleteTask = async (taskId) => {
        try {
            await axios.delete(`https://project-management-backend-95eo.onrender.com/api/tasks/${taskId}`);
        } catch (err) {
            console.error(err.response.data);
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!project) {
        return <div>Project not found</div>;
    }

    return (
        <div style={{ padding: '20px' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>{project.name}</h1>
                <Link to="/dashboard">Back to Dashboard</Link>
            </header>
            <p>{project.description}</p>

            <div style={{ marginTop: '20px' }}>
                <h2>Create New Board</h2>
                <form onSubmit={onBoardSubmit} style={{ display: 'flex', flexDirection: 'column', width: '300px' }}>
                    <input
                        type="text"
                        name="name"
                        value={boardFormData.name}
                        onChange={onBoardChange}
                        placeholder="Board Name"
                        required
                        style={{ margin: '5px 0', padding: '5px' }}
                    />
                    <button type="submit" style={{ margin: '5px 0', padding: '5px' }}>Create Board</button>
                </form>
            </div>

            <div style={{ marginTop: '20px' }}>
                <h2>Create New Task</h2>
                <form onSubmit={onTaskSubmit} style={{ display: 'flex', flexDirection: 'column', width: '300px' }}>
                    <select
                        value={selectedBoard}
                        onChange={(e) => setSelectedBoard(e.target.value)}
                        style={{ margin: '5px 0', padding: '5px' }}
                    >
                        {project.boards.map((board) => (
                            <option key={board._id} value={board._id}>
                                {board.name}
                            </option>
                        ))}
                    </select>
                    <input
                        type="text"
                        name="title"
                        value={taskFormData.title}
                        onChange={onTaskChange}
                        placeholder="Task Title"
                        required
                        style={{ margin: '5px 0', padding: '5px' }}
                    />
                    <textarea
                        name="description"
                        value={taskFormData.description}
                        onChange={onTaskChange}
                        placeholder="Task Description"
                        style={{ margin: '5px 0', padding: '5px' }}
                    ></textarea>
                    <button type="submit" style={{ margin: '5px 0', padding: '5px' }}>Create Task</button>
                </form>
            </div>

            <div style={{ display: 'flex', overflowX: 'auto', marginTop: '20px' }}>
                {project.boards.map((board) => (
                    <div key={board._id} style={{ flex: '0 0 300px', border: '1px solid #ccc', margin: '10px', padding: '10px', borderRadius: '5px' }}>
                        <h2>{board.name}</h2>
                        {board.tasks.map((task) => (
                            <div key={task._id} style={{ border: '1px solid #eee', margin: '5px', padding: '5px', borderRadius: '3px', cursor: 'pointer' }} onClick={() => setSelectedTask(task)}>
                                <h4>{task.title}</h4>
                                <p>{task.description}</p>
                                <button onClick={(e) => { e.stopPropagation(); deleteTask(task._id); }}>Delete</button>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
            <TaskModal task={selectedTask} onClose={() => setSelectedTask(null)} />
        </div>
    );
};

export default Project;
