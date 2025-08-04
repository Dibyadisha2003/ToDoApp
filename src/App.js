import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { contractABI } from './abi'; // Ensure abi.js exports 'contractABI'

const contractAddress = "0xf00A07027fF338c8e8fdb29f094B5Ff8Fc0e6831"; // Hardcoded for now

const App = () => {
  const [walletAddress, setWalletAddress] = useState('');
  const [contract, setContract] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    const init = async () => {
      if (window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const accounts = await provider.send('eth_requestAccounts', []);
          const signer = await provider.getSigner();
          const todoContract = new ethers.Contract(contractAddress, contractABI, signer); // ✅ correct ABI

          setWalletAddress(accounts[0]);
          setContract(todoContract);
        } catch (error) {
          console.error('Auto wallet connect failed:', error);
        }
      } else {
        alert('Please install MetaMask!');
      }
    };

    init();
  }, []);

  const fetchTasks = async () => {
    if (!contract) return;
    try {
      const taskCount = await contract.getTotalTasks();
      const allTasks = [];
      for (let i = 0; i < taskCount; i++) {
        const task = await contract.getTask(i);
        allTasks.push(`${task[0]} ${task[1] ? '✅' : '❌'}`);
      }
      setTasks(allTasks);
    } catch (err) {
      console.error('Fetching tasks failed', err);
    }
  };

  const addTask = async () => {
    if (!contract) {
      alert('Smart contract not connected yet.');
      return;
    }
    if (newTask.trim() === '') return;

    try {
      const tx = await contract.addTask(newTask);
      await tx.wait();
      setNewTask('');
      fetchTasks();
    } catch (err) {
      console.error('Add task error:', err);
    }
  };

  useEffect(() => {
    if (contract) {
      fetchTasks();
    }
  }, [contract]);

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>📋 Todo DApp</h1>

      <p><strong>Wallet:</strong> {walletAddress || 'Connecting...'}</p>
      {!contract && <p style={styles.warning}>Please wait while we connect to the contract...</p>}

      <div style={styles.inputContainer}>
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Enter your task"
          style={styles.input}
        />
        <button onClick={addTask} style={styles.addButton}>Add Task</button>
      </div>

      <h3>📝 Your Tasks</h3>
      {tasks.length === 0 ? (
        <p>No tasks found.</p>
      ) : (
        <ul>
          {tasks.map((task, idx) => (
            <li key={idx}>{task}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '600px',
    margin: '40px auto',
    fontFamily: 'Arial, sans-serif',
    padding: '20px',
    background: '#fff',
    borderRadius: '12px',
    boxShadow: '0 0 12px rgba(0,0,0,0.1)',
  },
  heading: {
    textAlign: 'center',
    color: '#333',
  },
  warning: {
    color: 'red',
  },
  inputContainer: {
    display: 'flex',
    marginTop: '20px',
  },
  input: {
    flex: 1,
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ccc',
  },
  addButton: {
    marginLeft: '10px',
    padding: '10px 16px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  }
};

export default App;
