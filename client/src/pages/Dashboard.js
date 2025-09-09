import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const [projects, setProjects] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
    });
    const { currentUser, logout } = useAuth();
    const { name, description } = formData;

    const fetchProjects = async () => {
        try {
            const res = await axios.get('https://project-management-backend-95eo.onrender.com/api/projects');
            setProjects(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const onChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('https://project-management-backend-95eo.onrender.com/api/projects', { name, description });
            setProjects([...projects, res.data]);
            setFormData({ name: '', description: '' });
        } catch (err) {
            console.error(err.response.data);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>Welcome, {currentUser && currentUser.name}</h1>
                <button onClick={logout}>Logout</button>
            </header>
            <div style={{ marginTop: '20px' }}>
                <h2>Create a new project</h2>
                <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', width: '300px' }}>
                    <input
                        type="text"
                        placeholder="Project Name"
                        name="name"
                        value={name}
                        onChange={onChange}
                        required
                        style={{ margin: '5px 0', padding: '5px' }}
                    />
                    <textarea
                        placeholder="Project Description"
                        name="description"
                        value={description}
                        onChange={onChange}
                        style={{ margin: '5px 0', padding: '5px' }}
                    ></textarea>
                    <input type="submit" value="Create Project" style={{ margin: '5px 0', padding: '5px' }} />
                </form>
            </div>
            <div style={{ marginTop: '20px' }}>
                <h2>Your Projects</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                    {projects.map((project) => (
                        <div key={project._id} style={{ border: '1px solid #ccc', padding: '10px', borderRadius: '5px' }}>
                            <h3>
                                <Link to={`/projects/${project._id}`}>{project.name}</Link>
                            </h3>
                            <p>{project.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
