import { useState } from "react";
import { Form, Input, Button, Checkbox, message } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../component/AuthLayout";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;



function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const onFinish = async (values: any) => {
    setLoading(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.email.trim(),
          password: values.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Sauvegarde des tokens et données utilisateur
        const tokens = {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
        };

        sessionStorage.setItem("access_token", tokens.access_token);
        sessionStorage.setItem("refresh_token", tokens.refresh_token);
        sessionStorage.setItem("user_email", data.email || "");
        sessionStorage.setItem("user_name", data.name || "");
        sessionStorage.setItem("user_role", data.role || "");

        // Données hôtel
        const hotelInfo = {
          name: data.hotel_name || "",
          logo: data.hotel_logo || "",
          address: data.hotel_address || "",
          city: data.hotel_city || "",
          country: data.hotel_country || "",
          phone: data.hotel_phone || "",
          website: data.hotel_website || "",
        };

        Object.entries(hotelInfo).forEach(([key, value]) => {
          sessionStorage.setItem(`hotel_${key}`, value);
        });

        // Sauvegarde complète
        sessionStorage.setItem("user_data", JSON.stringify({ ...tokens, ...data }));
        sessionStorage.setItem("hotel_data", JSON.stringify(hotelInfo));

        message.success("Connexion réussie ! Bienvenue sur la plateforme.");
        
        setTimeout(() => {
          const role = data.role?.toLowerCase();
          if (role === "superadmin") navigate("/staff/dashboard");
          else if (role === "admin") navigate("/admin/dashboard");
          else if (role === "receptionist") navigate("/receptionniste/dashboard");
          else navigate("/staff/dashboard");
        }, 1500);
      } else {
        let errorMsg = "Erreur de connexion";
        switch (response.status) {
          case 400:
          case 422:
            errorMsg = data.message || "Informations invalides";
            break;
          case 401:
            errorMsg = data.message || "Email ou mot de passe incorrect";
            break;
          case 404:
            errorMsg = data.message || "Compte introuvable";
            break;
          case 429:
            errorMsg = "Trop de tentatives. Réessayez dans quelques minutes";
            break;
          case 500:
            errorMsg = "Erreur serveur. Réessayez plus tard";
            break;
          default:
            errorMsg = data.message || "Une erreur est survenue";
        }
        message.error(errorMsg);
      }
    } catch (err) {
      console.error("Erreur réseau:", err);
      message.error("Impossible de se connecter au serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Connectez-vous
        </h1>
        <p className="text-gray-600">
          Connectez-vous à votre espace personnel
        </p>
      </div>

      <Form
        form={form}
        name="login"
        requiredMark={false}
        onFinish={onFinish}
        layout="vertical"
        size="large"
      >
        <Form.Item
          name="email"
          label="Adresse e-mail"
          rules={[
            { required: true, message: "Veuillez entrer votre e-mail" },
            { type: "email", message: "E-mail invalide" },
          ]}
        >
          <Input
            prefix={<MailOutlined className="text-gray-400" />}
            placeholder="exemple@email.com"
            className="rounded-lg"
          />
        </Form.Item>

        <Form.Item
          name="password"
          label="Mot de passe"
          rules={[
            {
              required: true,
              message: "Veuillez entrer votre mot de passe",
            },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined className="text-gray-400" />}
            placeholder="••••••••"
            className="rounded-lg"
          />
        </Form.Item>

        <Form.Item>
          <div className="flex items-center justify-between">
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox>Se souvenir de moi</Checkbox>
            </Form.Item>

            <Link
              to="/forgotpassword"
              className="text-purple-700 hover:text-purple-900 font-semibold transition-colors"
            >
              Mot de passe oublié ?
            </Link>
          </div>
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            className="w-full h-12 !bg-purple-800 hover:!bg-purple-900 border-none rounded-lg text-base font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            Se connecter
          </Button>
        </Form.Item>

        <div className="text-center mt-6">
          <span className="text-gray-600">
            Vous n'avez pas de compte ?{" "}
          </span>

          <Link
            to="/register"
            className="text-purple-700 hover:text-purple-900 font-semibold transition-colors"
          >
            S'inscrire
          </Link>
        </div>
      </Form>
    </AuthLayout>
  );
}

export default LoginForm;