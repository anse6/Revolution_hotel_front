import { useState } from "react";
import { Form, Input, Button, message } from "antd";
import { UserOutlined, MailOutlined, LockOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../component/AuthLayout";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function Register() {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const onFinish = async (values: any) => {
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/hotel/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim().toLowerCase(),
          password: values.password,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        message.success("Compte créé avec succès ! Redirection...");
        setTimeout(() => navigate("/login"), 2500);
      } else {
        const errorMsg = data.message || data.error || "Erreur lors de l'inscription";
        message.error(errorMsg);
      }
    } catch {
      message.error("Erreur réseau. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Créer un compte
        </h1>
        <p className="text-gray-600">
          Rejoignez-nous en quelques clics
        </p>
      </div>

      <Form
        form={form}
        name="register"
        requiredMark={false}
        onFinish={onFinish}
        layout="vertical"
        size="large"
      >
        <Form.Item
          name="name"
          label="Nom complet"
          rules={[
            { required: true, message: "Veuillez entrer votre nom complet" },
            { min: 2, message: "Le nom doit contenir au moins 2 caractères" },
          ]}
        >
          <Input
            prefix={<UserOutlined className="text-gray-400" />}
            placeholder="Jean Dupont"
            className="rounded-lg"
          />
        </Form.Item>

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
            placeholder="hotel@exemple.com"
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
            {
              pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
              message: "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre",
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
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            className="w-full h-12 !bg-purple-800 hover:!bg-purple-900 border-none rounded-lg text-base font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            Créer mon compte
          </Button>
        </Form.Item>

        <div className="text-center mt-6">
          <span className="text-gray-600">
            Déjà un compte ?{" "}
          </span>

          <Link
            to="/login"
            className="text-purple-700 hover:text-purple-900 font-semibold transition-colors"
          >
            Se connecter
          </Link>
        </div>
      </Form>
    </AuthLayout>
  );
}

export default Register;