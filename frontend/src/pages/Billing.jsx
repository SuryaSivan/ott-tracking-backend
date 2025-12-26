import { useEffect, useState } from "react";
import api from "../services/api";

const Billing = () => {
  const [bills, setBills] = useState([]);

  const [form, setForm] = useState({
    patientName: "",
    uhid: "",
    age: "",
    gender: "MALE",
    procedureName: "",
    amount: "",
  });

  const [remarks, setRemarks] = useState("");

  // =========================
  // FETCH ALL BILLS
  // =========================
  const fetchBills = async () => {
    try {
      const res = await api.get("/billing/all");
      setBills(res.data);
    } catch (err) {
      alert("Failed to fetch bills");
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  // =========================
  // CREATE BILL
  // =========================
  const handleCreateBill = async (e) => {
    e.preventDefault();

    try {
      await api.post("/billing/create", form);
      alert("Bill created ✅");
      setForm({
        patientName: "",
        uhid: "",
        age: "",
        gender: "MALE",
        procedureName: "",
        amount: "",
      });
      fetchBills();
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  // =========================
  // MARK PAID
  // =========================
  const markPaid = async (id) => {
    try {
      await api.put(`/billing/pay/${id}`);
      alert("Payment done & QR generated ✅");
      fetchBills();
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  // =========================
  // CANCEL BILL
  // =========================
  const cancelBill = async (id) => {
    if (!remarks) {
      alert("Enter cancellation remarks");
      return;
    }

    try {
      await api.put(`/billing/cancel/${id}`, { remarks });
      alert("Bill cancelled ❌");
      setRemarks("");
      fetchBills();
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Billing Dashboard</h2>

      {/* ===== CREATE BILL ===== */}
      <form onSubmit={handleCreateBill}>
        <h3>Create Bill</h3>

        <input
          placeholder="Patient Name"
          value={form.patientName}
          onChange={(e) =>
            setForm({ ...form, patientName: e.target.value })
          }
        />
        <br />

        <input
          placeholder="UHID"
          value={form.uhid}
          onChange={(e) => setForm({ ...form, uhid: e.target.value })}
        />
        <br />

        <input
          placeholder="Age"
          type="number"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
        />
        <br />

        <select
          value={form.gender}
          onChange={(e) => setForm({ ...form, gender: e.target.value })}
        >
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
          <option value="OTHER">Other</option>
        </select>
        <br />

        <input
          placeholder="Procedure Name"
          value={form.procedureName}
          onChange={(e) =>
            setForm({ ...form, procedureName: e.target.value })
          }
        />
        <br />

        <input
          placeholder="Amount"
          type="number"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
        />
        <br />

        <button type="submit">Create Bill</button>
      </form>

      <hr />

      {/* ===== BILL LIST ===== */}
      <h3>All Bills</h3>

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>Patient</th>
            <th>UHID</th>
            <th>Procedure</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {bills.map((bill) => (
            <tr key={bill._id}>
              <td>{bill.patientName}</td>
              <td>{bill.uhid}</td>
              <td>{bill.procedureName}</td>
              <td>{bill.amount}</td>
              <td>{bill.paymentStatus}</td>
              <td>{bill.billStatus}</td>

              <td>
                {bill.paymentStatus === "UNPAID" && (
                  <button onClick={() => markPaid(bill._id)}>
                    Mark Paid
                  </button>
                )}

                {bill.billStatus !== "CANCELLED" && (
                  <>
                    <br />
                    <input
                      placeholder="Cancel remarks"
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                    <br />
                    <button onClick={() => cancelBill(bill._id)}>
                      Cancel
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Billing;