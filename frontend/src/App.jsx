import React, { useEffect, useState } from "react";
import {
  register,
  login,
  profile,
  updateProfile,
  getTransactions,
  getSummary,
  createTransaction,
  updateTransaction,
  deleteTransaction
} from "./api";

const cats = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Education",
  "Other"
];

const incomeCats = ["Salary", "Freelance", "Other"];

const empty = {
  title: "",
  amount: "",
  type: "expense",
  category: "Food",
  date: new Date().toISOString().slice(0, 10),
  description: ""
};

const money = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

function Auth({ done }) {
  const [mode, setMode] = useState("login");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const response =
        mode === "login"
          ? await login(form)
          : await register(form);

      localStorage.setItem("expense_token", response.data.token);

      done(response.data.user);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Authentication failed"
      );
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-slate-950 p-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-3xl bg-white p-8 shadow-2xl"
      >
        <p className="text-xs font-black tracking-widest text-indigo-600">
          PERSONAL FINANCE
        </p>

        <h1 className="text-3xl font-black">
          Smart Expense Tracker
        </h1>

        {error && (
          <p className="rounded-xl bg-red-50 p-3 text-red-600">
            {error}
          </p>
        )}

        {mode === "register" && (
          <input
            className="field"
            placeholder="Full name"
            value={form.name}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value
              })
            }
            required
          />
        )}

        <input
          className="field"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) =>
            setForm({
              ...form,
              email: e.target.value
            })
          }
          required
        />

        <input
          className="field"
          type="password"
          placeholder="Password (6+ characters)"
          value={form.password}
          onChange={(e) =>
            setForm({
              ...form,
              password: e.target.value
            })
          }
          required
        />

        <button className="primary w-full">
          {mode === "login"
            ? "Login"
            : "Create account"}
        </button>

        <button
          type="button"
          className="w-full text-sm font-bold text-indigo-600"
          onClick={() =>
            setMode(
              mode === "login"
                ? "register"
                : "login"
            )
          }
        >
          {mode === "login"
            ? "Create an account"
            : "Back to login"}
        </button>
      </form>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("expense_token")
  );

  const [user, setUser] = useState(null);

  const [page, setPage] = useState("dashboard");

  const [transactions, setTransactions] = useState([]);

  const [summary, setSummary] = useState({
    income: 0,
    expense: 0,
    balance: 0,
    count: 0,
    categoryTotals: {},
    monthly: {}
  });

  const [form, setForm] = useState(empty);

  const [editId, setEditId] = useState(null);

  const [search, setSearch] = useState("");

  const [type, setType] = useState("All");

  const [category, setCategory] = useState("All");

  const [error, setError] = useState("");

  function logout() {
    localStorage.removeItem("expense_token");

    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    if (!token) return;

    profile()
      .then((response) => {
        setUser(response.data.user);
      })
      .catch(() => {
        logout();
      });
  }, [token]);

  async function loadData() {
    try {
      const [transactionsResponse, summaryResponse] =
        await Promise.all([
          getTransactions({
            search,
            type,
            category
          }),
          getSummary()
        ]);

      setTransactions(transactionsResponse.data);

      setSummary(summaryResponse.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Request failed"
      );
    }
  }

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user, search, type, category]);

  if (!token) {
    return (
      <Auth
        done={(userData) => {
          setUser(userData);

          setToken(
            localStorage.getItem("expense_token")
          );
        }}
      />
    );
  }

  async function saveTransaction(e) {
    e.preventDefault();

    try {
      const data = {
        ...form,
        amount: Number(form.amount)
      };

      if (editId) {
        await updateTransaction(editId, data);
      } else {
        await createTransaction(data);
      }

      setForm(empty);
      setEditId(null);

      setPage("transactions");

      loadData();
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Save failed"
      );
    }
  }

  async function deleteTransactionHandler(id) {
    if (!confirm("Delete this transaction?")) {
      return;
    }

    await deleteTransaction(id);

    loadData();
  }

  function editTransaction(transaction) {
    setEditId(transaction._id);

    setForm({
      title: transaction.title,
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category,
      date: new Date(transaction.date)
        .toISOString()
        .slice(0, 10),
      description: transaction.description || ""
    });

    setPage("add");
  }

  return (
    <div className="min-h-screen bg-slate-50">

      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl justify-between p-5">

          <div>
            <p className="eyebrow">
              MONEY MANAGER
            </p>

            <h1 className="text-xl font-black">
              Smart Expense Tracker
            </h1>
          </div>

          <div className="flex gap-2">

            <button
              className="secondary"
              onClick={() => setPage("profile")}
            >
              {user?.name}
            </button>

            <button
              className="primary"
              onClick={logout}
            >
              Logout
            </button>

          </div>

        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-5 p-5">

        <aside className="hidden w-52 shrink-0 rounded-2xl bg-slate-950 p-3 md:block">

          {[
            "dashboard",
            "transactions",
            "add",
            "profile"
          ].map((item) => (

            <button
              key={item}
              className="nav"
              onClick={() => {

                if (item === "add") {
                  setForm(empty);
                  setEditId(null);
                }

                setPage(item);
              }}
            >

              {item === "add"
                ? "+ Add transaction"
                : item[0].toUpperCase() +
                  item.slice(1)}

            </button>

          ))}

        </aside>

        <main className="min-w-0 flex-1">

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 p-3 text-red-600">
              {error}
            </div>
          )}

          {page === "dashboard" && (
            <Dashboard summary={summary} />
          )}

          {page === "profile" && (
            <Profile
              user={user}
              setUser={setUser}
            />
          )}

          {page === "add" && (
            <TransactionForm
              form={form}
              setForm={setForm}
              save={saveTransaction}
              editId={editId}
            />
          )}

          {page === "transactions" && (
            <Transactions
              transactions={transactions}
              search={search}
              setSearch={setSearch}
              type={type}
              setType={setType}
              category={category}
              setCategory={setCategory}
              edit={editTransaction}
              deleteTransaction={
                deleteTransactionHandler
              }
            />
          )}

        </main>

      </div>

    </div>
  );
}

function Dashboard({ summary }) {

  const categoryTotals =
    Object.entries(
      summary.categoryTotals || {}
    );

  const months =
    Object.entries(
      summary.monthly || {}
    ).slice(-6);

  const max = Math.max(
    ...categoryTotals.map(
      (item) => item[1]
    ),
    1
  );

  return (
    <>
      <p className="eyebrow">
        OVERVIEW
      </p>

      <h2 className="title">
        Financial Dashboard
      </h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <Card
          number={money(summary.income)}
          label="Total income"
        />

        <Card
          number={money(summary.expense)}
          label="Total expenses"
        />

        <Card
          number={money(summary.balance)}
          label="Current balance"
        />

        <Card
          number={summary.count}
          label="Transactions"
        />

      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">

        <section className="panel">

          <h3 className="section">
            Category-wise expenses
          </h3>

          {categoryTotals.map(
            ([categoryName, value]) => (

              <div
                className="mb-4"
                key={categoryName}
              >

                <div className="flex justify-between text-sm font-bold">

                  <span>
                    {categoryName}
                  </span>

                  <span>
                    {money(value)}
                  </span>

                </div>

                <div className="mt-1 h-3 rounded bg-slate-100">

                  <div
                    className="h-3 rounded bg-indigo-600"
                    style={{
                      width: `${
                        (value / max) * 100
                      }%`
                    }}
                  />

                </div>

              </div>

            )
          )}

        </section>

        <section className="panel">

          <h3 className="section">
            Monthly income vs expense
          </h3>

          {months.map(
            ([month, values]) => {

              const maxMonth =
                Math.max(
                  values.income,
                  values.expense,
                  1
                );

              return (
                <div
                  className="mb-4"
                  key={month}
                >

                  <div className="text-sm font-bold">
                    {month}
                  </div>

                  <div className="mt-1 h-3 rounded bg-emerald-100">

                    <div
                      className="h-3 rounded bg-emerald-500"
                      style={{
                        width: `${
                          (values.income /
                            maxMonth) *
                          100
                        }%`
                      }}
                    />

                  </div>

                  <div className="mt-1 h-3 rounded bg-rose-100">

                    <div
                      className="h-3 rounded bg-rose-500"
                      style={{
                        width: `${
                          (values.expense /
                            maxMonth) *
                          100
                        }%`
                      }}
                    />

                  </div>

                </div>
              );
            }
          )}

        </section>

      </div>
    </>
  );
}

function Card({ number, label }) {

  return (
    <div className="panel">

      <p className="muted">
        {label}
      </p>

      <p className="mt-2 text-2xl font-black">
        {number}
      </p>

    </div>
  );
}

function TransactionForm({
  form,
  setForm,
  save,
  editId
}) {

  const categories =
    form.type === "income"
      ? incomeCats
      : cats;

  return (
    <form
      onSubmit={save}
      className="panel max-w-2xl space-y-4"
    >

      <p className="eyebrow">
        {editId ? "UPDATE" : "NEW"}
      </p>

      <h2 className="title">
        {editId
          ? "Edit transaction"
          : "Add transaction"}
      </h2>

      <input
        className="field"
        placeholder="Title"
        value={form.title}
        onChange={(e) =>
          setForm({
            ...form,
            title: e.target.value
          })
        }
        required
      />

      <div className="grid gap-4 sm:grid-cols-2">

        <input
          className="field"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Amount"
          value={form.amount}
          onChange={(e) =>
            setForm({
              ...form,
              amount: e.target.value
            })
          }
          required
        />

        <select
          className="field"
          value={form.type}
          onChange={(e) =>
            setForm({
              ...form,
              type: e.target.value,
              category:
                e.target.value === "income"
                  ? "Salary"
                  : "Food"
            })
          }
        >

          <option value="expense">
            Expense
          </option>

          <option value="income">
            Income
          </option>

        </select>

      </div>

      <div className="grid gap-4 sm:grid-cols-2">

        <select
          className="field"
          value={form.category}
          onChange={(e) =>
            setForm({
              ...form,
              category: e.target.value
            })
          }
        >

          {categories.map((item) => (
            <option key={item}>
              {item}
            </option>
          ))}

        </select>

        <input
          className="field"
          type="date"
          value={form.date}
          onChange={(e) =>
            setForm({
              ...form,
              date: e.target.value
            })
          }
        />

      </div>

      <textarea
        className="field"
        rows="4"
        placeholder="Description"
        value={form.description}
        onChange={(e) =>
          setForm({
            ...form,
            description: e.target.value
          })
        }
      />

      <button className="primary">
        {editId
          ? "Update"
          : "Save transaction"}
      </button>

    </form>
  );
}

function Transactions({
  transactions,
  search,
  setSearch,
  type,
  setType,
  category,
  setCategory,
  edit,
  deleteTransaction
}) {

  return (
    <>
      <div className="flex flex-wrap justify-between gap-3">

        <div>

          <p className="eyebrow">
            TRANSACTIONS
          </p>

          <h2 className="title">
            Transaction History
          </h2>

        </div>

      </div>

      <div className="panel mt-5 grid gap-3 sm:grid-cols-3">

        <input
          className="field"
          placeholder="Search..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        <select
          className="field"
          value={type}
          onChange={(e) =>
            setType(e.target.value)
          }
        >

          <option>All</option>
          <option>Income</option>
          <option>Expense</option>

        </select>

        <select
          className="field"
          value={category}
          onChange={(e) =>
            setCategory(e.target.value)
          }
        >

          <option>All</option>

          {cats.map((item) => (
            <option key={item}>
              {item}
            </option>
          ))}

        </select>

      </div>

      <div className="mt-4 space-y-3">

        {transactions.map((transaction) => (

          <div
            className="panel flex flex-wrap justify-between gap-3"
            key={transaction._id}
          >

            <div>

              <b>
                {transaction.title}
              </b>

              <p className="muted">
                {transaction.category} ·{" "}
                {new Date(
                  transaction.date
                ).toLocaleDateString("en-IN")}
              </p>

              <p className="muted">
                {transaction.description}
              </p>

            </div>

            <div className="text-right">

              <b
                className={
                  transaction.type === "income"
                    ? "text-emerald-600"
                    : "text-rose-600"
                }
              >

                {transaction.type === "income"
                  ? "+"
                  : "-"}

                {money(transaction.amount)}

              </b>

              <div>

                <button
                  className="mr-3 text-sm font-bold text-indigo-600"
                  onClick={() =>
                    edit(transaction)
                  }
                >
                  Edit
                </button>

                <button
                  className="text-sm font-bold text-rose-600"
                  onClick={() =>
                    deleteTransaction(
                      transaction._id
                    )
                  }
                >
                  Delete
                </button>

              </div>

            </div>

          </div>

        ))}

        {!transactions.length && (
          <div className="panel py-12 text-center muted">
            No transactions found.
          </div>
        )}

      </div>
    </>
  );
}

function Profile({ user, setUser }) {

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || ""
  });

  const [message, setMessage] =
    useState("");

  async function save(e) {

    e.preventDefault();

    try {

      const response =
        await updateProfile(form);

      setUser(response.data.user);

      setMessage(
        "Profile updated successfully."
      );

    } catch (error) {

      setMessage(
        error.response?.data?.message ||
          "Update failed"
      );
    }
  }

  return (
    <form
      onSubmit={save}
      className="panel max-w-xl space-y-4"
    >

      <p className="eyebrow">
        ACCOUNT
      </p>

      <h2 className="title">
        Profile Management
      </h2>

      <input
        className="field"
        value={form.name}
        onChange={(e) =>
          setForm({
            ...form,
            name: e.target.value
          })
        }
        required
      />

      <input
        className="field"
        type="email"
        value={form.email}
        onChange={(e) =>
          setForm({
            ...form,
            email: e.target.value
          })
        }
        required
      />

      <button className="primary">
        Save profile
      </button>

      {message && (
        <p className="text-indigo-600">
          {message}
        </p>
      )}

    </form>
  );
}

export default App;