import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { collection, addDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
//  react hot Toast Setup
import toast, { Toaster } from 'react-hot-toast';
const notify = () => toast('Here is your toast.');
// <button onClick={notify}>Make me a toast</button>
// <Toaster />

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const editId = searchParams.get('edit');

  const [user, setUser] = useState(null);
  const [loadingTask, setLoadingTask] = useState(false);

  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) navigate('/login');
      else setUser(currentUser);
    });
  }, [navigate]);

  // 🔹 If we are editing, fetch the task data
  useEffect(() => {
    const fetchTask = async () => {
      if (!editId) return;
      setLoadingTask(true);
      const docRef = doc(db, 'tasks', editId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setTaskName(data.taskName);
        setDescription(data.description);
        setAssignee(data.assignee);
        setPriority(data.priority);
        setDueDate(data.dueDate);
      } else {
        alert('Task not found');
        navigate('/mytasks');
      }
      setLoadingTask(false);
    };
    fetchTask();
  }, [editId, navigate]);
  // handle Log Out
  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const handleCancel = () => {
    setTaskName('');
    setDescription('');
    setAssignee('');
    setPriority('');
    setDueDate('');
    navigate('/mytasks');
  };

  // 🔹 Create or Update Task
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) return alert('Please login first.');

    try {
      if (editId) {
        // 🟢 UPDATE MODE
        const docRef = doc(db, 'tasks', editId);
        await updateDoc(docRef, {
          taskName,
          description,
          assignee,
          priority,
          dueDate,
        });
        alert('✅ Task Updated Successfully!');
      } else {
        // 🟢 CREATE MODE
        await addDoc(collection(db, 'tasks'), {
          taskName,
          description,
          assignee,
          priority,
          dueDate,
          userId: user.uid,
          createdAt: new Date(),
          completed: false,
        });
        alert('✅ Task Created Successfully!');
      }

      navigate('/mytasks');
    } catch (err) {
      console.error(err);
      alert('❌ Something went wrong!');
    }
  };

  if (loadingTask) {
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
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* ===== Top Navbar ===== */}
      <nav className="flex items-center bg-white shadow px-8 py-4">
        {/* Left: logo */}
        <div className="flex items-center">
          <h1 className="text-2xl font-bold text-blue-600">Task Master</h1>
        </div>

        {/* Center: nav links */}
        <div className="flex-1 flex justify-center">
          <ul className="flex gap-6 text-gray-700 font-medium">
            <li
              onClick={() => navigate('/mytasks')}
              className="hover:text-blue-600 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300 rounded"
              tabIndex={0}
            >
              My Tasks
            </li>
            <li
              onClick={() => navigate('/completed')}
              className="hover:text-blue-600 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300 rounded"
              tabIndex={0}
            >
              Completed Tasks
            </li>
          </ul>
        </div>

        {/* Right: actions */}
        <div className="flex items-center">
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* ===== Main Form ===== */}
      <main className="flex-grow flex justify-center items-start mt-10">
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-md w-full max-w-lg">
          <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">
            {editId ? 'Update Task' : 'Create New Task'}
          </h2>

          {/* Task Name */}
          <div className="mb-4">
            <label className="block mb-1 text-gray-700 font-medium">Task Name</label>
            <input
              type="text"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              className="w-full border border-gray-300 p-2 rounded focus:outline-blue-500"
              required
            />
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="block mb-1 text-gray-700 font-medium">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-300 p-2 rounded focus:outline-blue-500"
              rows="3"
              required
            ></textarea>
          </div>
          {/* Priority */}
          <div className="mb-4">
            <label className="block mb-1 text-gray-700 font-medium">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full border border-gray-300 p-2 rounded focus:outline-blue-500"
              required
            >
              <option value="">Select priority</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* Due Date */}
          <div className="mb-4">
            <label className="block mb-1 text-gray-700 font-medium">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full border border-gray-300 p-2 rounded focus:outline-blue-500"
              required
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={handleCancel}
              className="px-5 py-2 rounded bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              {editId ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
