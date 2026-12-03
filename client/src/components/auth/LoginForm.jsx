import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useLogin } from "../../hooks/mutations/useLogin";
import { useAuth } from "../../hooks/useAuth";

import Button from "../ui/Button";
import Input from "../ui/Input";
import { useState } from "react";

function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();

  const { refreshUser } = useAuth();

  const from = location.state?.from?.pathname || "/dashboard";
  const [debugMessage, setDebugMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const loginMutation = useLogin();

  

const onSubmit = async (formData) => {
  try {
    const loginResponse = await loginMutation.mutateAsync(formData);

    console.log("Login response:", loginResponse);

    const user = await refreshUser();

    console.log("User after refresh:", user);

    if (!user) {
  setDebugMessage(
    "Login API succeeded, but /auth/me returned no user. Check the session cookie.",
  );

  toast.error("Login succeeded, but your session could not be verified.");
  return;
}

setDebugMessage("Session verified successfully.");

    toast.success("Login successful.");

    navigate(from, { replace: true });
  } catch (error) {
    console.log("Login error:", error?.response?.data);

    toast.error(
      error?.response?.data?.message || "Invalid email or password.",
    );
  }
};



  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Input
        label="Email"
        type="email"
        placeholder="Enter your email"
        error={errors.email}
        {...register("email", {
          required: "Email is required",
        })}
      />

      <Input
        label="Password"
        type="password"
        placeholder="Enter your password"
        error={errors.password}
        {...register("password", {
          required: "Password is required",
          minLength: {
            value: 6,
            message: "Minimum 6 characters",
          },
        })}
      />

      <Button type="submit" loading={loginMutation.isPending}>
        Login
      </Button>
      {debugMessage && (
  <p className="text-sm text-red-500 wrap-break-word">
    {debugMessage}
  </p>
)}
    </form>
  );
}

export default LoginForm;
