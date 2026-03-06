import { useState } from "react";
import { useLocation } from "wouter";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";

export default function Login() {
  const [, setLocation] = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));

      if (!userDoc.exists()) {
        throw new Error("User role not found.");
      }

      const role = userDoc.data().role;

      if (role === "admin") setLocation("/admin-dashboard");
      else if (role === "lawyer") setLocation("/lawyer-dashboard");
      else setLocation("/client-dashboard");

  } catch (err: unknown) {
  // Type guard needed before accessing .message
  const message = err instanceof Error ? err.message : "Login failed";
  setError(message);
}

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleLogin}
        className="bg-white p-8 rounded shadow-md w-96"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">
          Law Firm Login
        </h2>

        {error && (
          <p className="text-red-500 text-sm mb-4">{error}</p>
        )}

        <input
          type="email"
          required
          placeholder="Email"
          className="w-full p-2 mb-4 border rounded"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          required
          placeholder="Password"
          className="w-full p-2 mb-4 border rounded"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p
          className="text-sm text-blue-600 mt-4 cursor-pointer text-center"
          onClick={() => setLocation("/forgot-password")}
        >
          Forgot Password?
        </p>

        <p
          className="text-sm text-center mt-2 cursor-pointer"
          onClick={() => setLocation("/signup")}
        >
          Don't have an account? Sign Up
        </p>
      </form>
    </div>
  );
}