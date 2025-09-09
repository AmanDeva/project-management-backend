import React, { useState } from 'react';
import axios from 'axios';

const TaskModal = ({ task, onClose }) => {
    const [comment, setComment] = useState('');

    const onCommentSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`https://project-management-backend-95eo.onrender.com/api/tasks/${task._id}/comments`, {
                content: comment,
            });
            setComment('');
        } catch (err) {
            console.error(err.response.data);
        }
    };

    if (!task) {
        return null;
    }

    return (
        <div className="modal-overlay">
            <div className="modal">
                <button className="modal-close" onClick={onClose}>
                    &times;
                </button>
                <h2>{task.title}</h2>
                <p>{task.description}</p>
                <div>
                    <h3>Comments</h3>
                    {task.comments && task.comments.map((comment) => (
                        <div key={comment._id}>
                            <p>{comment.content}</p>
                        </div>
                    ))}
                    <form onSubmit={onCommentSubmit}>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Add a comment"
                        ></textarea>
                        <button type="submit">Add Comment</button>
                    </form>
                </div>
                <div>
                    <h3>Subtasks</h3>
                    {task.subtasks && task.subtasks.map((subtask) => (
                        <div key={subtask._id}>
                            <p>{subtask.title}</p>
                        </div>
                    ))}
                </div>
                <div>
                    <h3>Attachments</h3>
                    {task.attachments && task.attachments.map((attachment, index) => (
                        <div key={index}>
                            <a href={`https://project-management-backend-95eo.onrender.com/${attachment.filePath}`} target="_blank" rel="noopener noreferrer">
                                {attachment.fileName}
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TaskModal;
