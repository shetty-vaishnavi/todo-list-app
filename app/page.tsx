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

  const [loading, setLoading] = useState(true);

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

      await fetchTodos(session.user.id);
    }

    setLoading(false);
  };

  // FETCH TODOS
  const fetchTodos = async (uid: string) => {
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .eq("user_id", uid)
      .order("id", { ascending: false });

    if (!error && data) {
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

    if (!error) {
      fetchTodos(userId);

      setTask("");
      setPriority("Medium");
      setDeadline("");
    }
  };

  // DELETE TODO
  const deleteTodo = async (id: number) => {
    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", id);

    if (!error) {
      fetchTodos(userId);
    }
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

    if (!error) {
      fetchTodos(userId);

      setTask("");
      setPriority("Medium");
      setDeadline("");

      setEditingId(null);
    }
  };

  // LOGOUT
  const logout = async () => {
    await supabase.auth.signOut();

    router.push("/auth");
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-2xl font-bold">
        Loading...
      </div>
    );
  }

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

          <input
            type="text"
            placeholder="Enter task..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
            className="border border-gray-300 p-3 rounded-xl outline-none"
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="border border-gray-300 p-3 rounded-xl outline-none"
          >
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="border border-gray-300 p-3 rounded-xl outline-none"
          />

        </div>

        {/* Button */}
        <div className="flex justify-center mb-10">

          {editingId ? (
            <button
              onClick={updateTodo}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl"
            >
              Update Task
            </button>
          ) : (
            <button
              onClick={addTodo}
              className="bg-black text-white px-6 py-3 rounded-xl"
            >
              Add Task
            </button>
          )}

        </div>

        {/* Todos */}
        <div className="space-y-5">

          {todos.length === 0 ? (
            <div className="text-center text-gray-500">
              No Tasks Added
            </div>
          ) : (
            todos.map((item) => (
              <div
                key={item.id}
                className="bg-slate-50 border border-gray-200 rounded-2xl p-5"
              >
                <div className="flex justify-between items-center">

                  <div>

                    <h2 className="text-xl font-semibold">
                      {item.task}
                    </h2>

                    <div className="flex gap-5 mt-2 text-sm text-gray-600">

                      <p>
                        <strong>Priority:</strong> {item.priority}
                      </p>

                      <p>
                        <strong>Deadline:</strong> {item.deadline}
                      </p>

                    </div>

                  </div>

                  <div className="flex gap-3">

                    <button
                      onClick={() => editTodo(item)}
                      className="bg-yellow-400 px-4 py-2 rounded-lg"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteTodo(item.id)}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg"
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

