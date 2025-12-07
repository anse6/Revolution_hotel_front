import { useState, useEffect } from "react";
import { Form, Input, Button, message } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../component/AuthLayout";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function ResetPassword() {
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    if (t) {
      setToken(t);
    } else {
      message.error("Token manquant ou invalide");
    }
  }, []);

  const onFinish = async (values: any) => {
    if (!token) {
      message.error("Token manquant ou invalide");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/reset-password/${token}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            new_password: values.password,
            confirm_password: values.confirm,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        message.success("Mot de passe réinitialisé avec succès !");
        form.resetFields();
        setTimeout(() => {
          navigate("/login");
        }, 3000);
      } else {
        let msg = "Une erreur est survenue";
        if (response.status === 404) msg = "Lien invalide ou expiré";
        else if (response.status === 400 || response.status === 422)
          msg = data.message || "Données invalides";
        else if (response.status === 429)
          msg = "Trop de tentatives, réessayez plus tard";
        
        message.error(msg);
      }
    } catch (err) {
      console.error("Erreur réseau:", err);
      message.error("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Nouveau mot de passe
        </h1>
        <p className="text-gray-600">
          Choisissez un mot de passe sécurisé
        </p>
      </div>

      <Form
        form={form}
        name="reset-password"
        requiredMark={false}
        onFinish={onFinish}
        layout="vertical"
        size="large"
      >
        <Form.Item
          name="password"
          label="Nouveau mot de passe"
          rules={[
            {
              required: true,
              message: "Veuillez entrer votre nouveau mot de passe",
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

        <Form.Item
          name="confirm"
          label="Confirmer le mot de passe"
          dependencies={["password"]}
          rules={[
            {
              required: true,
              message: "Veuillez confirmer votre mot de passe",
            },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("password") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error("Les mots de passe ne correspondent pas")
                );
              },
            }),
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
            Réinitialiser mon mot de passe
          </Button>
        </Form.Item>

        <div className="text-center mt-6">
          <span className="text-gray-600">
            Vous vous souvenez ?{" "}
          </span>
          <a
             href="/login"
             className="text-purple-700 hover:text-purple-900 font-semibold transition-colors"
             onClick={(e) => {
               e.preventDefault();
               navigate("/login");
             }}
          >
            Se connecter
          </a>
        </div>
      </Form>
    </AuthLayout>
  );
}

export default ResetPassword;
