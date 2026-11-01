import toast from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Plus, Trash2, Edit, Save, ListPlus, AlignJustify, ArrowUp, ArrowDown } from 'lucide-react';

export default function FormBuilder({ token }) {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);

  // New field form state
  const [isAdding, setIsAdding] = useState(false);
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [newField, setNewField] = useState({
    name: '',
    label: '',
    label_mr: '',
    label_hi: '',
    type: 'text',
    group: 'Additional Information',
    options: '',
    isRequired: false
  });

  useEffect(() => {
    fetchFields();
  }, []);

  const fetchFields = async () => {
    try {
      const res = await fetch('/api/admin/form-fields', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setFields(data.data);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleAddField = async (e) => {
    e.preventDefault();
    try {
      // Parse options if select/radio
      let optionsArray = null;
      if (['select', 'radio', 'checkbox'].includes(newField.type) && newField.options) {
        optionsArray = newField.options.split(',').map(s => s.trim());
      }

      const payload = {
        name: newField.name.replace(/\s+/g, ''), // no spaces for internal key
        label: newField.label,
        label_mr: newField.label_mr,
        label_hi: newField.label_hi,
        type: newField.type,
        group: newField.group,
        options: optionsArray,
        validations: { required: newField.isRequired },
      };

      if (!editingFieldId) {
        payload.order = fields.length + 1;
        payload.isCore = false;
      }

      const url = editingFieldId 
        ? `/api/admin/form-fields/${editingFieldId}`
        : '/api/admin/form-fields';
      
      const method = editingFieldId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        fetchFields();
        resetForm();
      } else {
        toast.error(data.message || 'Failed to save field');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error saving field');
    }
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingFieldId(null);
    setNewField({ name: '', label: '', label_mr: '', label_hi: '', type: 'text', group: 'Additional Information', options: '', isRequired: false });
  };

  const handleEditClick = (field) => {
    setEditingFieldId(field.id);
    setNewField({
      name: field.name,
      label: field.label,
      label_mr: field.label_mr || '',
      label_hi: field.label_hi || '',
      type: field.type,
      group: field.group,
      options: field.options ? field.options.join(', ') : '',
      isRequired: field.validations?.required || false,
      isCore: field.isCore
    });
    setIsAdding(true);
    // scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this field?')) return;
    try {
      const res = await fetch(`/api/admin/form-fields/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchFields();
      } else {
        toast.error(data.message || 'Failed to delete field');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const moveField = async (index, direction) => {
    if (
      (direction === -1 && index === 0) || 
      (direction === 1 && index === fields.length - 1)
    ) return;

    const newFields = [...fields];
    const temp = newFields[index];
    newFields[index] = newFields[index + direction];
    newFields[index + direction] = temp;

    // Update their local order properties
    newFields.forEach((f, i) => { f.order = i + 1; });
    
    setFields(newFields);

    try {
      await fetch('/api/admin/form-fields/reorder/update', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ fields: newFields.map(f => ({ id: f.id, order: f.order })) })
      });
    } catch (err) {
      console.error('Failed to save order', err);
    }
  };

  if (loading) return <div>Loading Form Builder...</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Dynamic Form Builder</h2>
          <p className="text-sm text-slate-500 mt-1">Configure the fields shown on the public registration page.</p>
        </div>
        <Button onClick={isAdding ? resetForm : () => setIsAdding(true)} className="bg-indigo-600 hover:bg-indigo-700">
          {isAdding ? 'Cancel' : <><Plus size={16} className="mr-2" /> Add Custom Field</>}
        </Button>
      </div>

      {isAdding && (
        <Card className="border-indigo-100 shadow-sm">
          <CardHeader className="bg-indigo-50/50 pb-4 border-b border-indigo-50">
            <CardTitle className="text-lg text-indigo-900 flex items-center gap-2">
              <ListPlus size={18} /> {editingFieldId ? 'Edit Field' : 'Create New Field'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleAddField} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">English Label</label>
                    <Input placeholder="e.g. Full Name" value={newField.label} onChange={e => setNewField({...newField, label: e.target.value})} required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Marathi Label (Optional)</label>
                    <Input placeholder="e.g. पूर्ण नाव" value={newField.label_mr} onChange={e => setNewField({...newField, label_mr: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Hindi Label (Optional)</label>
                    <Input placeholder="e.g. पूरा नाम" value={newField.label_hi} onChange={e => setNewField({...newField, label_hi: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Internal Key (camelCase)</label>
                  <Input placeholder="e.g. fullName" value={newField.name} onChange={e => setNewField({...newField, name: e.target.value.replace(/\s+/g, '')})} required disabled={newField.isCore} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Input Type</label>
                  <select 
                    className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:bg-slate-50"
                    value={newField.type} 
                    onChange={e => setNewField({...newField, type: e.target.value})}
                    disabled={newField.isCore}
                  >
                    <option value="text">Short Text</option>
                    <option value="email">Email</option>
                    <option value="number">Number</option>
                    <option value="date">Date</option>
                    <option value="select">Dropdown (Select)</option>
                    <option value="radio">Radio Buttons</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Group (Section Header)</label>
                  <Input placeholder="e.g. Additional Information" value={newField.group} onChange={e => setNewField({...newField, group: e.target.value})} required />
                </div>
                
                {['select', 'radio', 'checkbox'].includes(newField.type) && (
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-semibold text-slate-600">Options (Comma separated)</label>
                    <Input placeholder="e.g. Small, Medium, Large, XL" value={newField.options} onChange={e => setNewField({...newField, options: e.target.value})} required disabled={newField.isCore} />
                  </div>
                )}
                
                <div className="flex items-center gap-2 md:col-span-2 mt-2">
                  <input type="checkbox" id="isRequired" checked={newField.isRequired} onChange={e => setNewField({...newField, isRequired: e.target.checked})} className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
                  <label htmlFor="isRequired" className="text-sm font-medium text-slate-700">Make this field mandatory</label>
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
                  <Save size={16} className="mr-2" /> Save Field
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 font-semibold tracking-wider">
            <tr>
              <th className="px-6 py-4 w-10"></th>
              <th className="px-6 py-4">Label</th>
              <th className="px-6 py-4">Key</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Group</th>
              <th className="px-6 py-4">Required</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fields.map((field) => (
              <tr key={field.id} className={`hover:bg-slate-50 transition-colors ${field.isCore ? 'bg-slate-50/50' : ''}`}>
                <td className="px-6 py-4 text-slate-300">
                  <AlignJustify size={16} />
                </td>
                <td className="px-6 py-4 flex items-center">
                  <div className="font-semibold text-slate-800">{field.label}</div>
                  {field.isCore && <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded ml-2 uppercase">Core</span>}
                </td>
                <td className="px-6 py-4 font-mono text-xs text-indigo-600">{field.name}</td>
                <td className="px-6 py-4 capitalize">{field.type}</td>
                <td className="px-6 py-4 text-slate-600">{field.group}</td>
                <td className="px-6 py-4">
                  {field.validations?.required ? (
                    <span className="text-xs font-medium text-rose-600 bg-rose-50 px-2 py-1 rounded">Yes</span>
                  ) : (
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">No</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right flex items-center justify-end gap-1">
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50" onClick={() => moveField(fields.indexOf(field), -1)} disabled={fields.indexOf(field) === 0}>
                    <ArrowUp size={16} />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50" onClick={() => moveField(fields.indexOf(field), 1)} disabled={fields.indexOf(field) === fields.length - 1}>
                    <ArrowDown size={16} />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-blue-600 hover:bg-blue-50 hover:text-blue-700 ml-1" onClick={() => handleEditClick(field)}>
                    <Edit size={16} />
                  </Button>
                  {!field.isCore && (
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-rose-600 hover:bg-rose-50 hover:text-rose-700 ml-1" onClick={() => handleDelete(field.id)}>
                      <Trash2 size={16} />
                    </Button>
                  )}
                </td>
              </tr>
            ))}
            {fields.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                  No fields configured yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
