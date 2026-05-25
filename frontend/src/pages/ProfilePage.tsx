import React, { useState } from 'react';
import { Navbar } from '../components/Layout/Navbar';
import { Card, CardBody, CardHeader, Input, Button } from '../components/UI';
import { User, Mail, Lock, Save } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.full_name || '',
    email: user?.email || '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    alert('Profile updated (mock)');
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar />
      <div className="pt-16 px-4 py-8 max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Profile Settings</h1>
          <p className="text-white/60">Manage your account information</p>
        </div>

        {/* Profile Card */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="font-semibold text-white">Account Information</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? 'Cancel' : 'Edit'}
            </Button>
          </CardHeader>
          <CardBody className="space-y-4">
            <Input
              label="Full Name"
              icon={<User size={16} />}
              value={formData.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              disabled={!isEditing}
            />

            <Input
              label="Email"
              type="email"
              icon={<Mail size={16} />}
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              disabled={!isEditing}
            />

            {isEditing && (
              <Button
                variant="primary"
                icon={<Save size={16} />}
                onClick={handleSave}
                className="w-full"
              >
                Save Changes
              </Button>
            )}
          </CardBody>
        </Card>

        {/* Plan Section */}
        <Card className="mt-6">
          <CardHeader className="font-semibold text-white">Current Plan</CardHeader>
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-white">Free Plan</p>
                <p className="text-sm text-white/60">1000 API calls per month</p>
              </div>
              <Button variant="ghost" size="sm">
                Upgrade
              </Button>
            </div>
          </CardBody>
        </Card>

        {/* Security Section */}
        <Card className="mt-6">
          <CardHeader className="font-semibold text-white">Security</CardHeader>
          <CardBody className="space-y-4">
            <Button
              variant="ghost"
              icon={<Lock size={16} />}
              className="w-full justify-start"
            >
              Change Password
            </Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
