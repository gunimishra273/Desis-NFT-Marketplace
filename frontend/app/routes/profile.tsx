import { useEffect, useState } from "react";
import { ArrowLeft, User, Globe, Wallet } from "lucide-react";
import { Link } from "react-router";
import { toast } from "react-hot-toast";
import api from "../api/axios";
import { updateProfile } from "../api/auth";

export default function Profile() {

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    display_name: "",
    description: "",
    website: ""
  });

  const fetchUser = async () => {
    try {

      const res = await api.get("/auth/me");

      setUser(res.data);

      setForm({
        display_name: res.data.display_name || "",
        description: res.data.description || "",
        website: res.data.website || ""
      });

    } catch (err) {

      console.error(err);
      toast.error("Failed to load profile");

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleSave = async () => {

    try {

      setSaving(true);

      const res = await updateProfile(form);

      toast.success("Profile updated");

      setUser(res.data.user);

    } catch (err: any) {

      toast.error(
        err?.response?.data?.message || "Update failed"
      );

    } finally {

      setSaving(false);

    }

  };

  if (loading) {
    return <div className="p-8">Loading profile...</div>;
  }

  return (

    <div className="p-8 max-w-3xl">

      <Link
        to="/"
        className="flex items-center gap-2 text-sm text-text-dim mb-6 hover:text-white"
      >
        <ArrowLeft size={16}/>
        Back
      </Link>

      <h1 className="text-3xl font-bold mb-8">
        My Profile
      </h1>

      <div className="bg-card-bg border border-border-gray rounded-2xl p-6 space-y-6">

        {/* USERNAME */}
        <div>
          <p className="text-xs text-text-dim">Username</p>
          <input value={user.username} disabled className="input" />
        </div>

        {/* EMAIL */}
        <div>
          <p className="text-xs text-text-dim">Email</p>
          <input value={user.email} disabled className="input" />
        </div>

        {/* DISPLAY NAME */}
        <div>
          <p className="text-xs text-text-dim mb-1">Display Name</p>
          <input
            value={form.display_name}
            placeholder={user.username}
            onChange={(e) =>
              setForm({ ...form, display_name: e.target.value })
            }
            className="input"
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <p className="text-xs text-text-dim mb-1">Description</p>
          <textarea
            value={form.description}
            placeholder="My description"
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            className="input resize-none"
          />
        </div>

        {/* WEBSITE */}
        <div>
          <p className="text-xs text-text-dim mb-1">Website</p>
          <input
            value={form.website}
            placeholder="My description"
            onChange={(e) =>
              setForm({ ...form, website: e.target.value })
            }
            className="input"
          />
        </div>

        {/* WALLET */}
        <div>
          <p className="text-xs text-text-dim">Wallet</p>
          <input
            value={`₹ ${user.wallet?.balance ?? 0}`}
            disabled
            className="input font-bold text-accent-blue"
          />
        </div>

        {/* JOINED */}
        <div>
          <p className="text-xs text-text-dim">Joined</p>
          <input
            value={new Date(user.joined_at).toLocaleDateString()}
            disabled
            className="input"
          />
        </div>

        {/* SAVE BUTTON */}

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-accent-blue py-3 rounded-lg font-bold hover:bg-blue-600 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>

      </div>

    </div>
  );
}