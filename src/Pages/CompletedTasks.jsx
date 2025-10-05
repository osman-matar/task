import React, { useEffect, useState } from 'react';
import { db, auth } from '../firebase';
import { collection, query, where, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

export default function Completed() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  // handle the logOut
  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };
  // 🟢 Fetch completed tasks for the current user
  const fetchTasks = async (userId) => {
    const q = query(
      collection(db, 'tasks'),
      where('userId', '==', userId),
      where('completed', '==', true),
      orderBy('createdAt', 'desc'),
    );

    const querySnapshot = await getDocs(q);
    const userTasks = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setTasks(userTasks);
    setLoading(false);
  };

  // 🔹 Check if user is logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate('/login');
        return;
      }
      fetchTasks(user.uid);
    });

    return () => unsubscribe();
  }, [navigate]);

  // 🗑️ Delete completed task
  const handleDelete = async (id) => {
    const confirmDelete = confirm('Are you sure you want to permanently delete this task?');
    if (!confirmDelete) return;

    await deleteDoc(doc(db, 'tasks', id));
    setTasks(tasks.filter((task) => task.id !== id));
  };

  if (loading) {
    return (
      <div className="spinner">
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* ===== Navbar ===== */}
      <nav className="flex justify-between items-center bg-white px-8 py-4 shadow">
        <h1 className="text-2xl font-bold text-blue-600">Task Master</h1>
        <div className="flex gap-6 text-gray-700 font-medium">
          <button onClick={() => navigate('/dashboard')} className="hover:text-blue-600">
            Create Task
          </button>
          <button onClick={() => navigate('/mytasks')} className="hover:text-blue-600">
            My Tasks
          </button>
          <button className="text-blue-600 font-semibold">Completed</button>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* ===== Completed Tasks Table ===== */}
      <div className="max-w-5xl mx-auto mt-10 bg-white p-6 rounded-lg shadow">
        <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">Completed Tasks</h2>

        {tasks.length === 0 ? (
          <p className="text-center text-gray-500">No completed tasks yet.</p>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-200 text-gray-700">
                <th className="p-2 text-left">Task Name</th>
                <th className="p-2 text-left">Priority</th>
                <th className="p-2 text-left">Due Date</th>
                <th className="p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className="border-b hover:bg-gray-50 transition">
                  <td className="p-2">{task.taskName}</td>
                  <td
                    className={`p-2 font-medium ${
                      task.priority === 'High'
                        ? 'text-red-600'
                        : task.priority === 'Medium'
                        ? 'text-yellow-600'
                        : 'text-green-600'
                    }`}
                  >
                    {task.priority}
                  </td>
                  <td className="p-2">{task.dueDate}</td>
                  <td className="p-2 text-center">
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
