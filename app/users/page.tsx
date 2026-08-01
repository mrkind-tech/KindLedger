"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

type User = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  staff_id: string;
  active: boolean;
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [showModal, setShowModal] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [fullName, setFullName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [staffId, setStaffId] =
    useState("");

  const [role, setRole] =
    useState("CASHIER");

  const [password, setPassword] =
    useState("");

  const [editingUser, setEditingUser] =
    useState<User | null>(null);

  const [editFullName, setEditFullName] =
    useState("");

  const [editRole, setEditRole] =
    useState("CASHIER");

  const [updating, setUpdating] =
    useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("full_name");

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    setUsers(data || []);

    setLoading(false);
  }
    async function createUser() {
    setSaving(true);

    const response = await fetch(
      "/api/users/create",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          staff_id: staffId,
          role,
        }),
      }
    );

    const result = await response.json();

    setSaving(false);

    if (!response.ok) {
      alert(
        result.error ??
          "Unable to create user."
      );
      return;
    }

    alert("User created successfully.");

    setShowModal(false);

    setFullName("");
    setEmail("");
    setPassword("");
    setStaffId("");
    setRole("CASHIER");

    loadUsers();
  }

  function openEdit(user: User) {
    setEditingUser(user);
    setEditFullName(user.full_name);
    setEditRole(user.role);
  }

  async function updateUser() {
    if (!editingUser) return;

    setUpdating(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: editFullName,
        role: editRole,
      })
      .eq("id", editingUser.id);

    setUpdating(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("User updated.");

    setEditingUser(null);

    loadUsers();
  }

  async function toggleStatus(user: User) {
    const { error } = await supabase
      .from("profiles")
      .update({
        active: !user.active,
      })
      .eq("id", user.id);

    if (error) {
      alert(error.message);
      return;
    }

    loadUsers();
  }

  const filteredUsers =
    users.filter((user) => {
      return (
        user.full_name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        user.email
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        user.staff_id
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    });

  if (loading) {
    return (
      <div className="p-10">
        Loading users...
      </div>
    );
  }
  return (
  <div className="flex bg-gray-100 min-h-screen">

    <Sidebar />

    <div className="flex-1">

      <Header />

      <div className="p-8">

        <div className="flex justify-between items-center mb-8">

          <h1 className="text-3xl font-bold">
            User Management
          </h1>

          <button
            onClick={() => setShowModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-lg"
          >
            + Add User
          </button>

        </div>

        <input
          className="border rounded-lg p-3 w-full mb-6"
          placeholder="Search users..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        <div className="bg-white rounded-xl shadow overflow-hidden">

          <table className="w-full">

            <thead className="bg-gray-50">

              <tr>

                <th className="text-left p-4">
                  Staff ID
                </th>

                <th className="text-left p-4">
                  Name
                </th>

                <th className="text-left p-4">
                  Email
                </th>

                <th className="text-left p-4">
                  Role
                </th>

                <th className="text-left p-4">
                  Status
                </th>

                <th className="text-right p-4">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {filteredUsers.length === 0 ? (

                <tr>

                  <td
                    colSpan={6}
                    className="text-center py-8 text-gray-500"
                  >
                    No users found.
                  </td>

                </tr>

              ) : (

                filteredUsers.map((user) => (

                  <tr
                    key={user.id}
                    className="border-t hover:bg-gray-50"
                  >

                    <td className="p-4">
                      {user.staff_id}
                    </td>

                    <td className="p-4 font-medium">
                      {user.full_name}
                    </td>

                    <td className="p-4">
                      {user.email}
                    </td>

                    <td className="p-4">
                      {user.role}
                    </td>

                    <td className="p-4">

                      <span
                        className={`px-3 py-1 rounded-full text-sm ${
                          user.active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {user.active
                          ? "Active"
                          : "Disabled"}
                      </span>

                    </td>

                    <td className="p-4">

                      <div className="flex justify-end gap-4">

                        <button
                          onClick={() => openEdit(user)}
                          className="text-blue-600 hover:underline"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            toggleStatus(user)
                          }
                          className={`${
                            user.active
                              ? "text-red-600"
                              : "text-green-600"
                          } hover:underline`}
                        >
                          {user.active
                            ? "Disable"
                            : "Enable"}
                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>
                    {/* ADD USER MODAL */}

          {showModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

              <div className="bg-white rounded-xl w-full max-w-lg p-6">

                <h2 className="text-2xl font-bold mb-6">
                  Add User
                </h2>

                <div className="space-y-4">

                  <input
                    className="border rounded-lg w-full p-3"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) =>
                      setFullName(e.target.value)
                    }
                  />

                  <input
                    className="border rounded-lg w-full p-3"
                    placeholder="Email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                  />

                  <input
                    className="border rounded-lg w-full p-3"
                    placeholder="Staff ID"
                    value={staffId}
                    onChange={(e) =>
                      setStaffId(e.target.value)
                    }
                  />

                  <input
                    type="password"
                    className="border rounded-lg w-full p-3"
                    placeholder="Password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                  />

                  <select
                    className="border rounded-lg w-full p-3"
                    value={role}
                    onChange={(e) =>
                      setRole(e.target.value)
                    }
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="MANAGER">MANAGER</option>
                    <option value="CASHIER">CASHIER</option>
                  </select>

                </div>

                <div className="flex justify-end gap-3 mt-6">

                  <button
                    onClick={() =>
                      setShowModal(false)
                    }
                    className="border px-5 py-3 rounded-lg"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={createUser}
                    disabled={saving}
                    className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-lg"
                  >
                    {saving
                      ? "Creating..."
                      : "Create User"}
                  </button>

                </div>

              </div>

            </div>
          )}

          {/* EDIT USER MODAL */}

          {editingUser && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

              <div className="bg-white rounded-xl w-full max-w-lg p-6">

                <h2 className="text-2xl font-bold mb-6">
                  Edit User
                </h2>

                <div className="space-y-4">

                  <input
                    className="border rounded-lg w-full p-3"
                    value={editFullName}
                    onChange={(e) =>
                      setEditFullName(e.target.value)
                    }
                  />

                  <select
                    className="border rounded-lg w-full p-3"
                    value={editRole}
                    onChange={(e) =>
                      setEditRole(e.target.value)
                    }
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="MANAGER">MANAGER</option>
                    <option value="CASHIER">CASHIER</option>
                  </select>

                </div>

                <div className="flex justify-end gap-3 mt-6">

                  <button
                    onClick={() =>
                      setEditingUser(null)
                    }
                    className="border px-5 py-3 rounded-lg"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={updateUser}
                    disabled={updating}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
                  >
                    {updating
                      ? "Saving..."
                      : "Save Changes"}
                  </button>

                </div>

              </div>

            </div>
          )}
                  </div>

      </div>

    </div>

  </div>
);
}