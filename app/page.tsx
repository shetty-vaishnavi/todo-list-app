"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

type Todo = {
  id: number;
  task: string;
  priority: string;
  deadline: string;
  user_id: string;
};

export default function Home() {
  const router = useRouter();

  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [deadline, setDeadline] = useState("");

  const [todos, setTodos] = useState<Todo[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [userId, setUserId] = useState("");

  // CHECK USER
  const checkUser = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/auth");
    } else {
      setUserId(session.user.id);

      fetchTodos(session.user.id);
    }
  };

  // FETCH TODOS
  const fetchTodos = async (uid: string) => {
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .eq("user_id", uid)
      .order("id", { ascending: false });

    if (error) {
      console.log(error);
      return;
    }

    if (data) {
      setTodos(data);
    }
  };

  useEffect(() => {
    checkUser();
  }, []);

  // ADD TODO
  const addTodo = async () => {
    if (!task.trim()) return;

    const { error } = await supabase.from("todos").insert([
      {
        task,
        priority,
        deadline,
        user_id: userId,
      },
    ]);

    if (error) {
      console.log(error);
      return;
    }

    fetchTodos(userId);

    setTask("");
    setPriority("Medium");
    setDeadline("");
  };

  // DELETE TODO
  const deleteTodo = async (id: number) => {
    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", id);

    if (error) {
      console.log(error);
      return;
    }

    fetchTodos(userId);
  };

  // EDIT TODO
  const editTodo = (item: Todo) => {
    setTask(item.task);
    setPriority(item.priority);
    setDeadline(item.deadline);

    setEditingId(item.id);
  };

  // UPDATE TODO
  const updateTodo = async () => {
    const { error } = await supabase
      .from("todos")
      .update({
        task,
        priority,
        deadline,
      })
      .eq("id", editingId);

    if (error) {
      console.log(error);
      return;
    }

    fetchTodos(userId);

    setTask("");
    setPriority("Medium");
    setDeadline("");

    setEditingId(null);
  };

  // LOGOUT
  const logout = async () => {
    await supabase.auth.signOut();

    router.push("/auth");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-300 p-10">

      <div className="max-w-3xl mx-auto bg-white p-8 rounded-3xl shadow-2xl">

        {/* Header */}
        <div className="flex justify-between items-center mb-10">

          <h1 className="text-4xl font-bold">
            Todo List
          </h1>

          <button
            onClick={logout}
            className="bg-red-500 text-white px-5 py-2 rounded-xl hover:bg-red-600 transition"
          >
            Logout
          </button>

        </div>

        {/* Form */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">

          {/* Task */}
          <input
            type="text"
            placeholder="Enter task..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
            className="border border-gray-300 p-3 rounded-xl outline-none"
          />

          {/* Priority */}
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="border border-gray-300 p-3 rounded-xl outline-none"
          >
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          {/* Deadline */}
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="border border-gray-300 p-3 rounded-xl outline-none"
          />
        </div>

        {/* Add/Update Button */}
        <div className="flex justify-center mb-10">

          {editingId ? (
            <button
              onClick={updateTodo}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition"
            >
              Update Task
            </button>
          ) : (
            <button
              onClick={addTodo}
              className="bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition"
            >
              Add Task
            </button>
          )}

        </div>

        {/* Todo List */}
        <div className="space-y-5">

          {todos.length === 0 ? (
            <div className="text-center text-gray-500 text-lg">
              No Tasks Added
            </div>
          ) : (
            todos.map((item) => (
              <div
                key={item.id}
                className="bg-slate-50 border border-gray-200 rounded-2xl p-5 shadow-sm"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                  {/* Task Info */}
                  <div>

                    <h2 className="text-xl font-semibold">
                      {item.task}
                    </h2>

                    <div className="flex gap-5 mt-2 text-sm text-gray-600">

                      <p>
                        <span className="font-semibold">
                          Priority:
                        </span>{" "}
                        {item.priority}
                      </p>

                      <p>
                        <span className="font-semibold">
                          Deadline:
                        </span>{" "}
                        {item.deadline || "Not Set"}
                      </p>

                    </div>

                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">

                    <button
                      onClick={() => editTodo(item)}
                      className="bg-yellow-400 px-4 py-2 rounded-lg hover:bg-yellow-500"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteTodo(item.id)}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                    >
                      Delete
                    </button>

                  </div>

                </div>
              </div>
            ))
          )}

        </div>

      </div>

    </div>
  );
}