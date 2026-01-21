"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  UserCircle,
  Lock,
  LogIn,
  Eye,
  EyeOff,
  Mail,
  ArrowRight,
  CheckCircle
} from "lucide-react";

const formVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

const inputVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3 }
  }
};

const logoVariants = {
  hidden: { scale: 0.8, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: {
      delay: 0.2,
      duration: 0.5,
      ease: "easeOut"
    }
  }
};

export default function LOGIN() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Nouveaux états pour le fond et les annonces
  const [backgroundImage, setBackgroundImage] = useState("/loginpg.png");
  const [announcements, setAnnouncements] = useState([]);

  // Réinitialisation du message d'erreur lorsque l'utilisateur modifie les entrées
  useEffect(() => {
    if (error) setError("");
  }, [formData.email, formData.password]);

  // Chargement de la configuration
  useEffect(() => {
    // Charger l'image de fond
    fetch("/gesperf/api/settings")
      .then(res => res.json())
      .then(data => {
        if (data.loginBackgroundImage) setBackgroundImage(data.loginBackgroundImage);
      })
      .catch(err => console.error("Erreur loading settings", err));

    // Charger les annonces
    fetch("/gesperf/api/announcements")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const now = new Date();
          const activeAnnouncements = data.filter(ann => {
            if (!ann.active) return false;
            if (ann.startDate && new Date(ann.startDate) > now) return false;
            // Si une date de fin est définie, on considère qu'elle est incluse (jusqu'à minuit)
            if (ann.endDate) {
              const end = new Date(ann.endDate);
              end.setHours(23, 59, 59, 999);
              if (now > end) return false;
            }
            return true;
          });
          setAnnouncements(activeAnnouncements);
        }
      })
      .catch(err => console.error("Erreur loading announcements", err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/gesperf/api/users/userMail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mail: formData.email,
          password: formData.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Échec de la connexion");
      }

      console.log("Connexion réussie :", result);

      if (!result.user) {
        throw new Error("Données utilisateur invalides");
      }

      const { role, id_user } = result.user;
      localStorage.setItem("userId", id_user);

      // Ajout des logs
      const logResponse = await fetch("/gesperf/api/logs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id_user: id_user }),
      });

      if (!logResponse.ok) {
        const errorData = await logResponse.json();
        throw new Error(errorData.message || "Erreur lors de l'ajout aux logs");
      }

      // Afficher le message de succès avant la redirection
      setSuccess(true);

      // Redirection après un court délai
      setTimeout(() => {
        switch (role) {
          case "admin":
            router.push("/gesperf/admin");
            break;
          case "resp":
          case "TeamHead":
            router.push("/gesperf/TeamHead");
            break;
          default:
            router.push("/gesperf/employees");
            break;
        }
      }, 1500);

    } catch (err) {
      console.error("Erreur lors de la requête :", err);
      setError(err.message || "Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-center items-center p-4 relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Overlay sombre pour améliorer la lisibilité */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

      {/* Announcements Ticker - Haut de page défilant */}
      {announcements.length > 0 && (
        <div className="absolute top-0 left-0 right-0 bg-white/90 backdrop-blur border-b border-gray-200 py-3 z-20 overflow-hidden shadow-sm">
          <div className="relative flex whitespace-nowrap overflow-hidden">
            <motion.div
              className="flex gap-16 min-w-full px-4"
              animate={{ x: ["100%", "-100%"] }}
              transition={{
                repeat: Infinity,
                ease: "linear",
                duration: Math.max(20, announcements.length * 10)
              }}
            >
              {announcements.map((ann, i) => (
                <div key={i} className="flex items-center gap-3 text-sm font-medium">
                  <span className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: ann.color || '#3b82f6' }} />
                  <span style={{ color: ann.color || '#1f2937' }}>{ann.content}</span>
                </div>
              ))}

              {/* Réplique pour l'effet de boucle infinie */}
              {announcements.map((ann, i) => (
                <div key={`dup-${i}`} className="flex items-center gap-3 text-sm font-medium">
                  <span className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: ann.color || '#3b82f6' }} />
                  <span style={{ color: ann.color || '#1f2937' }}>{ann.content}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      )}

      <motion.div
        initial="hidden"
        animate="visible"
        variants={logoVariants}
        className="mb-8 text-center relative z-10"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full shadow-lg mb-4">
          <UserCircle className="text-white w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-white drop-shadow-lg">Bienvenue</h1>
        <p className="text-blue-100 mt-1 drop-shadow-md">Connectez-vous à votre compte</p>
      </motion.div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={formVariants}
        className="w-full max-w-md bg-white/95 backdrop-blur-md rounded-xl shadow-2xl overflow-hidden relative z-10"
      >
        {success ? (
          <div className="p-8 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 10 }}
              className="mx-auto mb-4 flex items-center justify-center w-16 h-16 bg-green-100 rounded-full"
            >
              <CheckCircle className="w-8 h-8 text-green-600" />
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Connexion réussie!</h2>
            <p className="text-gray-600 mb-6">Vous allez être redirigé vers votre tableau de bord.</p>
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : (
          <div className="p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <LogIn className="w-5 h-5 mr-2 text-blue-600" />
              Connexion
            </h2>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-3 bg-red-50 text-red-700 rounded-lg border border-red-100 flex items-start"
              >
                <span className="text-sm">{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleLogin}>
              <motion.div
                className="mb-6"
                variants={inputVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.1 }}
              >
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Adresse email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-3 py-3 border border-gray-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm text-gray-700"
                    placeholder="votre@email.com"
                    required
                  />
                </div>
              </motion.div>

              <motion.div
                className="mb-7"
                variants={inputVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.2 }}
              >
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Mot de passe
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-12 py-3 border border-gray-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm text-gray-700"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </motion.div>

              <div className="flex items-center justify-between mb-7">
                <motion.div
                  className="flex items-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <input
                    id="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                    Se souvenir de moi
                  </label>
                </motion.div>

              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className={`w-full flex items-center justify-center py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg shadow-md hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all ${isLoading ? "opacity-80 cursor-not-allowed" : ""
                  }`}
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                ) : (
                  <LogIn className="w-5 h-5 mr-2" />
                )}
                {isLoading ? "Connexion en cours..." : "Se connecter"}
              </motion.button>
            </form>
          </div>
        )}
      </motion.div>


    </div>
  );
}
