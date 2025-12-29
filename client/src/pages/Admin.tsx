import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertVenueSchema } from "@shared/schema";
import { useCreateVenue, useDeleteVenue, useVenues } from "@/hooks/use-navi-data";
import { Loader2, Plus, Trash2, Edit2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Admin() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: venues, isLoading } = useVenues();
  const { mutate: createVenue, isPending: isCreating } = useCreateVenue();
  const { mutate: deleteVenue, isPending: isDeleting } = useDeleteVenue();

  const form = useForm({
    resolver: zodResolver(insertVenueSchema),
    defaultValues: {
      name: "",
      category: "Restaurant",
      area: "West Bay",
      priceLevel: 2,
      moodTags: [],
      images: [],
    }
  });

  const onSubmit = (data: any) => {
    createVenue(data, {
      onSuccess: () => {
        setIsModalOpen(false);
        form.reset();
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-display text-gray-900">Venue Manager</h1>
            <p className="text-gray-500 text-sm mt-1">Demo Admin Panel - No Auth Required</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-black text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-gray-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Venue
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              Loading venues...
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-gray-700">Name</th>
                  <th className="px-6 py-4 font-semibold text-gray-700">Category</th>
                  <th className="px-6 py-4 font-semibold text-gray-700">Area</th>
                  <th className="px-6 py-4 font-semibold text-gray-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {venues?.map((venue) => (
                  <tr key={venue.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{venue.name}</td>
                    <td className="px-6 py-4 text-gray-500">{venue.category}</td>
                    <td className="px-6 py-4 text-gray-500">{venue.area}</td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteVenue(venue.id)}
                        disabled={isDeleting}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Simple Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h2 className="text-xl font-bold mb-4">Add New Venue</h2>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input {...form.register("name")} className="w-full p-2 border rounded-lg" placeholder="e.g. Nobu" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <input {...form.register("category")} className="w-full p-2 border rounded-lg" placeholder="Japanese" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Area</label>
                  <input {...form.register("area")} className="w-full p-2 border rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Price Level (1-3)</label>
                <select {...form.register("priceLevel", { valueAsNumber: true })} className="w-full p-2 border rounded-lg">
                  <option value={1}>$</option>
                  <option value={2}>$$</option>
                  <option value={3}>$$$</option>
                </select>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50"
                >
                  {isCreating ? "Saving..." : "Create Venue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
