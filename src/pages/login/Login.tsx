import { Eye, EyeOff, Loader2, Mail, Lock } from "lucide-react";
import { useState } from "react";
import styles from "./login.module.css";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase"; // adjust path as needed

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();

        const { email, password } = formData;

        if (!email || !password) {
            alert("Please fill out all fields");
            return;
        }

        setIsLoggingIn(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            navigate("/admin");
        } catch (error) {
            console.error("Login failed:", error);
            alert("Login failed. Please check your credentials.");
        } finally {
            setIsLoggingIn(false);
        }
    }

    return (
        <div className={styles.page_container}>
            <div className={styles.form_container}>
                <div>
                    <h1>Welcome Back</h1>
                    <p>Sign in to your account</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Email Field */}
                    <div className={styles.email_container}>
                        <label>
                            <span>
                                <Mail /> <span>Email</span>
                            </span>
                        </label>
                        <div>
                            <input
                                type="email"
                                className={styles.email_input}
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        email: e.target.value,
                                    })
                                }
                            />
                        </div>
                    </div>

                    {/* Password Field */}
                    <div className={styles.password_container}>
                        <label>
                            <span>
                                <Lock /> Password
                            </span>
                        </label>
                        <div className={styles.password_wrapper}>
                            <input
                                type={showPassword ? "text" : "password"}
                                autoComplete="current-password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        password: e.target.value,
                                    })
                                }
                            />
                            <button
                                type="button"
                                className={styles.show_password_button}
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff /> : <Eye />}
                            </button>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoggingIn}
                        aria-busy={isLoggingIn}
                        className={styles.submit_button}
                    >
                        {isLoggingIn ? (
                            <>
                                <Loader2 className={styles.loader_icon} />
                                Loading...
                            </>
                        ) : (
                            "Sign in"
                        )}
                    </button>
                </form>
            </div>

            <div className={styles.image_container}>
                {/* Add an image or illustration here */}
            </div>
        </div>
    );
}