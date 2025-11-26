import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [transactions, setTransactions] = useState([]);
  const [formData, setFormData] = useState({
    UserID: "test-user-1",
    Type: "Expense",
    Category: "",
    Amount: "",
    Date: "",
    Description: ""
  });

  // Correct API URL including $default stage
  const API_BASE_URL = "https://nvcfay5oaf.execute-api.eu-north-1.amazonaws.com/$default";

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({ 
      ...formData, 
      [e.target.name]: e.target.value 
    });
  };

  // Fetch all transactions
  const fetchTransactions = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/transactions`);
      const data = await res.json();

      if (Array.isArray(data)) {
        setTransactions(data);
      } else if (data.transaction) {
        // Single transaction returned (from Lambda POST)
        setTransactions(prev => [...prev, data.transaction]);
      } else {
        console.error("Unexpected GET response:", data);
      }
    } catch (err) {
      console.error("GET request failed:", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Submit new transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Create unique TransactionID
    const transactionID = "tnx" + Date.now();

    const payload = {
      TransactionID: transactionID,
      UserID: formData.UserID,
      Type: formData.Type,
      Category: formData.Category,
      Amount: Number(formData.Amount),
      Date: formData.Date,
      Description: formData.Description
    };

    try {
      const res = await fetch(`${API_BASE_URL}/transactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        alert("Transaction added successfully!");
        fetchTransactions(); // Refresh transaction list
        setFormData({
          UserID: formData.UserID,
          Type: "Expense",
          Category: "",
          Amount: "",
          Date: "",
          Description: ""
        });
      } else {
        alert("Failed to add transaction: " + JSON.stringify(data));
      }
    } catch (err) {
      console.error("POST error:", err);
      alert("Network error - cannot add transaction");
    }
  };

  return (
    <div className="App">
      <h1>Transaction Tracker</h1>

      {/* Transaction Form */}
      <form className="transaction-form" onSubmit={handleSubmit}>
        <select name="Type" value={formData.Type} onChange={handleChange}>
          <option value="Expense">Expense</option>
          <option value="Income">Income</option>
        </select>

        <input
          type="text"
          name="Category"
          placeholder="Category"
          value={formData.Category}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="Amount"
          placeholder="Amount"
          value={formData.Amount}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="Date"
          value={formData.Date}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="Description"
          placeholder="Description (optional)"
          value={formData.Description}
          onChange={handleChange}
        />

        <button type="submit">Add Transaction</button>
      </form>

      {/* Transaction List */}
      <h2>Your Transactions</h2>
      <div className="transaction-list">
        {transactions.length === 0 ? (
          <p>No transactions yet.</p>
        ) : (
          transactions.map((tx) => (
            <div key={tx.TransactionID} className="transaction-card">
              <p><strong>{tx.Type}</strong> — {tx.Category}</p>
              <p>Amount: R{tx.Amount}</p>
              <p>Date: {tx.Date}</p>
              {tx.Description && <p>Note: {tx.Description}</p>}
              <p className="small-id">ID: {tx.TransactionID}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
