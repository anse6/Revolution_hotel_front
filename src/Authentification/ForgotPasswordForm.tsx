import { useState } from "react";
import { Form, Input, Button, message } from "antd";
import { MailOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import AuthLayout from "../component/AuthLayout";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function ForgotPasswordForm() {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const onFinish = async (values: any) => {
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: values.email.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        message.success(data.message || "Email de réinitialisation envoyé avec succès !");
        form.resetFields();
      } else {
        let errorMsg = "Une erreur est survenue";

        switch (response.status) {
          case 400:
          case 422:
            errorMsg = data.message || "Données invalides ou format incorrect";
            break;
          case 404:
            errorMsg = data.message || "Adresse email non trouvée";
            break;
          case 429:
            errorMsg = data.message || "Trop de tentatives, veuillez réessayer plus tard";
            break;
          case 500:
            errorMsg = "Erreur serveur, veuillez réessayer plus tard";
            break;
          default:
            errorMsg = data.message || "Impossible d'envoyer l'email";
        }

        message.error(errorMsg);
      }
    } catch (error) {
      console.error("Erreur réseau:", error);
      message.error("Connexion au serveur impossible. Vérifiez votre réseau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Mot de passe oublié ?
        </h1>
        <p className="text-gray-600">
          Entrez votre email pour recevoir un lien de réinitialisation
        </p>
      </div>

      <Form
        form={form}
        name="forgot-password"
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
            placeholder="exemple@hotel.com"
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
            Envoyer le lien
          </Button>
        </Form.Item>

        <div className="text-center mt-6">
          <Link
            to="/login"
            className="text-purple-700 hover:text-purple-900 font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeftOutlined /> Retour à la connexion
          </Link>
        </div>
      </Form>
    </AuthLayout>
  );
}

export default ForgotPasswordForm;