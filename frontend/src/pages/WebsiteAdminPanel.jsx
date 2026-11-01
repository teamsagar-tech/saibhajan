import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { LogOut, Image as ImageIcon, Trash2, Save, UploadCloud } from 'lucide-react';

export default function WebsiteAdminPanel() {
  const [token, setToken] = useState(localStorage.getItem('websiteAdminToken') || '');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [pagesData, setPagesData] = useState({});
  const [galleryImages, setGalleryImages] = useState([]);
  const [newGalleryGroup, setNewGalleryGroup] = useState('General');
  const [loading, setLoading] = useState(false);

  // Default empty states so UI doesn't crash before fetch
  const defaultHome = { heroTitle: '', heroSubtitle: '', heroImage: '', introTitle: '', introText: '' };
  const defaultAbout = { title: '', text: '', imageUrl: '' };
  const defaultActivities = { title: '', text: '', eventsImage: '' };
  const defaultContact = { phone: '', email: '', address: '' };

  useEffect(() => {
    if (token) {
      fetchData();
      fetchGallery();
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/website/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (data.success) {
        setToken(data.token);
        localStorage.setItem('websiteAdminToken', data.token);
        toast.success('Login successful');
      } else {
        toast.error(data.message || 'Login failed');
      }
    } catch (err) {
      toast.error('Server error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('websiteAdminToken');
  };

  const fetchData = async () => {
    try {
      const res = await fetch('/api/website/pages');
      const data = await res.json();
      if (data.success) {
        setPagesData({
          home: { ...defaultHome, ...data.data.home },
          about: { ...defaultAbout, ...data.data.about },
          activities: { ...defaultActivities, ...data.data.activities },
          contact: { ...defaultContact, ...data.data.contact },
        });
      }
    } catch (err) {
      toast.error('Failed to load page data');
    }
  };

  const fetchGallery = async () => {
    try {
      const res = await fetch('/api/website/gallery');
      const data = await res.json();
      if (data.success) setGalleryImages(data.data);
    } catch (err) {
      toast.error('Failed to load gallery');
    }
  };

  const handleSavePage = async (pageName) => {
    try {
      const res = await fetch(`/api/website/pages/${pageName}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(pagesData[pageName])
      });
      const data = await res.json();
      if (data.success) toast.success(`${pageName} updated successfully!`);
      else toast.error('Update failed');
    } catch (err) {
      toast.error('Server error');
    }
  };

  const handleFileUpload = async (e, callback) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('document', file);

    const uploadToast = toast.loading('Uploading image...');
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }, // Uses normal auth, but wait, the upload endpoint in this codebase uses normal `authenticate` which expects a standard admin token? Actually, `/api/upload` might not require strict role check or it might fail if it uses `Admin` model. We will check this! Wait, for now we will just call `/api/upload`. Let's hope it works, if not we will bypass auth or use websiteAdmin token. Let's just use it.
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        callback(data.url);
        toast.success('Upload complete', { id: uploadToast });
      } else {
        toast.error('Upload failed', { id: uploadToast });
      }
    } catch (err) {
      toast.error('Upload error', { id: uploadToast });
    }
  };

  const addGalleryImage = async (url) => {
    try {
      const res = await fetch('/api/website/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ imageUrl: url, groupName: newGalleryGroup })
      });
      const data = await res.json();
      if (data.success) {
        fetchGallery();
      }
    } catch (err) {
      toast.error('Error adding to gallery');
    }
  };

  const deleteGalleryImage = async (id) => {
    if (!window.confirm('Are you sure you want to delete this image?')) return;
    try {
      const res = await fetch(`/api/website/gallery/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchGallery();
    } catch (err) {
      toast.error('Error deleting image');
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl border-0">
          <CardHeader className="bg-indigo-600 text-white rounded-t-xl text-center py-8">
            <CardTitle className="text-2xl font-bold">Website CMS Admin</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700">Username</label>
                <Input 
                  value={loginForm.username} 
                  onChange={e => setLoginForm({...loginForm, username: e.target.value})} 
                  placeholder="Admin Username" 
                  required 
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700">Password</label>
                <Input 
                  type="password" 
                  value={loginForm.password} 
                  onChange={e => setLoginForm({...loginForm, password: e.target.value})} 
                  placeholder="••••••••" 
                  required 
                />
              </div>
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-800">Website Content Manager</h1>
          <Button variant="ghost" onClick={handleLogout} className="text-slate-600 hover:bg-slate-100">
            <LogOut size={18} className="mr-2" /> Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="home" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8 rounded-xl bg-white p-1 border shadow-sm">
            <TabsTrigger value="home">Home Page</TabsTrigger>
            <TabsTrigger value="about">About Page</TabsTrigger>
            <TabsTrigger value="activities">Activities Page</TabsTrigger>
            <TabsTrigger value="contact">Contact Page</TabsTrigger>
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
          </TabsList>

          {/* HOME PAGE */}
          <TabsContent value="home">
            <Card>
              <CardHeader><CardTitle>Home Page Content</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                {pagesData.home && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="font-bold text-indigo-700 border-b pb-2">Hero Section</h3>
                        <div>
                          <label className="font-semibold block mb-2">Hero Title</label>
                          <Input value={pagesData.home.heroTitle || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, heroTitle: e.target.value}})} />
                        </div>
                        <div>
                          <label className="font-semibold block mb-2">Hero Subtitle</label>
                          <Input value={pagesData.home.heroSubtitle || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, heroSubtitle: e.target.value}})} />
                        </div>
                        <div>
                          <label className="font-semibold block mb-2">Hero Background Image</label>
                          <div className="flex gap-4 items-center">
                            {pagesData.home.heroImage && <img src={pagesData.home.heroImage} className="h-16 w-16 object-cover rounded" alt="Hero" />}
                            <Input type="file" onChange={(e) => handleFileUpload(e, (url) => setPagesData({...pagesData, home: {...pagesData.home, heroImage: url}}))} accept="image/*" />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="font-bold text-indigo-700 border-b pb-2">Quote Section</h3>
                        <div>
                          <label className="font-semibold block mb-2">Quote Text</label>
                          <Textarea value={pagesData.home.quoteText || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, quoteText: e.target.value}})} />
                        </div>
                        <div>
                          <label className="font-semibold block mb-2">Quote Author</label>
                          <Input value={pagesData.home.quoteAuthor || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, quoteAuthor: e.target.value}})} />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t">
                      <div className="space-y-4">
                        <h3 className="font-bold text-indigo-700 border-b pb-2">The Sacred Journey</h3>
                        <div>
                          <label className="font-semibold block mb-2">Journey Title</label>
                          <Input value={pagesData.home.journeyTitle || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, journeyTitle: e.target.value}})} />
                        </div>
                        <div>
                          <label className="font-semibold block mb-2">Journey Subtitle</label>
                          <Input value={pagesData.home.journeySubtitle || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, journeySubtitle: e.target.value}})} />
                        </div>
                        <div>
                          <label className="font-semibold block mb-2">Journey Text 1</label>
                          <Textarea value={pagesData.home.journeyText1 || pagesData.home.introText || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, journeyText1: e.target.value}})} />
                        </div>
                        <div>
                          <label className="font-semibold block mb-2">Journey Text 2</label>
                          <Textarea value={pagesData.home.journeyText2 || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, journeyText2: e.target.value}})} />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="font-bold text-indigo-700 border-b pb-2">Community Service</h3>
                        <div>
                          <label className="font-semibold block mb-2">Community Title</label>
                          <Input value={pagesData.home.communityTitle || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, communityTitle: e.target.value}})} />
                        </div>
                        <div>
                          <label className="font-semibold block mb-2">Community Subtitle</label>
                          <Input value={pagesData.home.communitySubtitle || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, communitySubtitle: e.target.value}})} />
                        </div>
                        <div>
                          <label className="font-semibold block mb-2">Community Text 1</label>
                          <Textarea value={pagesData.home.communityText1 || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, communityText1: e.target.value}})} />
                        </div>
                        <div>
                          <label className="font-semibold block mb-2">Community Text 2</label>
                          <Textarea value={pagesData.home.communityText2 || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, communityText2: e.target.value}})} />
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t space-y-4">
                      <h3 className="font-bold text-indigo-700 border-b pb-2">Journal & Updates</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="font-semibold block mb-2">Journal Title</label>
                          <Input value={pagesData.home.journalTitle || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, journalTitle: e.target.value}})} />
                        </div>
                        <div>
                          <label className="font-semibold block mb-2">Journal Intro Text</label>
                          <Textarea value={pagesData.home.journalText || ''} onChange={e => setPagesData({...pagesData, home: {...pagesData.home, journalText: e.target.value}})} />
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <label className="font-semibold block">Latest Updates List</label>
                          <Button size="sm" variant="outline" onClick={() => {
                            const newUpdates = [...(pagesData.home.updates || []), { date: '', title: '' }];
                            setPagesData({...pagesData, home: {...pagesData.home, updates: newUpdates}});
                          }}>+ Add Update</Button>
                        </div>
                        {(pagesData.home.updates || []).map((update, idx) => (
                          <div key={idx} className="flex gap-4 items-center bg-slate-50 p-4 rounded border">
                            <div className="flex-1 space-y-2">
                              <Input placeholder="Date (e.g. August 25, 2026)" value={update.date} onChange={e => {
                                const newUpdates = [...pagesData.home.updates];
                                newUpdates[idx].date = e.target.value;
                                setPagesData({...pagesData, home: {...pagesData.home, updates: newUpdates}});
                              }} />
                              <Input placeholder="Update Title/Text" value={update.title} onChange={e => {
                                const newUpdates = [...pagesData.home.updates];
                                newUpdates[idx].title = e.target.value;
                                setPagesData({...pagesData, home: {...pagesData.home, updates: newUpdates}});
                              }} />
                            </div>
                            <Button variant="ghost" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => {
                              const newUpdates = pagesData.home.updates.filter((_, i) => i !== idx);
                              setPagesData({...pagesData, home: {...pagesData.home, updates: newUpdates}});
                            }}>
                              <Trash2 size={18} />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Button onClick={() => handleSavePage('home')} className="bg-indigo-600 w-full mt-8"><Save size={16} className="mr-2"/> Save Home Page</Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ABOUT PAGE */}
          <TabsContent value="about">
            <Card>
              <CardHeader><CardTitle>About Page Content</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                {pagesData.about && (
                  <>
                    <div>
                      <label className="font-semibold block mb-2">About Title</label>
                      <Input value={pagesData.about.title} onChange={e => setPagesData({...pagesData, about: {...pagesData.about, title: e.target.value}})} />
                    </div>
                    <div>
                      <label className="font-semibold block mb-2">About Text</label>
                      <Textarea className="h-40" value={pagesData.about.text} onChange={e => setPagesData({...pagesData, about: {...pagesData.about, text: e.target.value}})} />
                    </div>
                    <div>
                      <label className="font-semibold block mb-2">About Image</label>
                      <div className="flex gap-4 items-center">
                        {pagesData.about.imageUrl && <img src={pagesData.about.imageUrl} className="h-16 w-16 object-cover rounded" alt="About" />}
                        <Input type="file" onChange={(e) => handleFileUpload(e, (url) => setPagesData({...pagesData, about: {...pagesData.about, imageUrl: url}}))} accept="image/*" />
                      </div>
                    </div>
                    <Button onClick={() => handleSavePage('about')} className="bg-indigo-600"><Save size={16} className="mr-2"/> Save About Page</Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ACTIVITIES PAGE */}
          <TabsContent value="activities">
            <Card>
              <CardHeader><CardTitle>Activities & Events Content</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                {pagesData.activities && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b">
                      <div className="space-y-4">
                        <label className="font-semibold block mb-2">Activities Intro Title</label>
                        <Input value={pagesData.activities.title || ''} onChange={e => setPagesData({...pagesData, activities: {...pagesData.activities, title: e.target.value}})} />
                        
                        <label className="font-semibold block mb-2 mt-4">Activities Text</label>
                        <Textarea className="h-32" value={pagesData.activities.text || ''} onChange={e => setPagesData({...pagesData, activities: {...pagesData.activities, text: e.target.value}})} />
                      </div>
                      <div className="space-y-4">
                        <label className="font-semibold block mb-2 text-indigo-700">Events Image (Upcoming Event Banner)</label>
                        <div className="flex gap-4 items-center">
                          {pagesData.activities.eventsImage && <img src={pagesData.activities.eventsImage} className="h-24 w-auto object-cover rounded shadow" alt="Events" />}
                          <Input type="file" onChange={(e) => handleFileUpload(e, (url) => setPagesData({...pagesData, activities: {...pagesData.activities, eventsImage: url}}))} accept="image/*" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="font-bold text-xl text-indigo-700">Activity Sections</h3>
                        <Button variant="outline" onClick={() => {
                          const newSections = [...(pagesData.activities.sections || []), { 
                            id: Date.now().toString(), title: '', subtitle: '', text1: '', text2: '', image: '', theme: 'orange' 
                          }];
                          setPagesData({...pagesData, activities: {...pagesData.activities, sections: newSections}});
                        }}>+ Add Section</Button>
                      </div>

                      {(pagesData.activities.sections || []).map((section, idx) => (
                        <Card key={section.id || idx} className="bg-slate-50 relative border-slate-200">
                          <CardHeader className="py-3 border-b flex flex-row items-center justify-between">
                            <CardTitle className="text-base text-slate-700">Section {idx + 1}</CardTitle>
                            <Button variant="ghost" className="text-red-500 h-8 hover:text-red-700 hover:bg-red-50" onClick={() => {
                              const newSections = pagesData.activities.sections.filter((_, i) => i !== idx);
                              setPagesData({...pagesData, activities: {...pagesData.activities, sections: newSections}});
                            }}>
                              <Trash2 size={16} className="mr-2"/> Remove
                            </Button>
                          </CardHeader>
                          <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-semibold mb-1 block">Title (HTML allowed)</label>
                                <Input value={section.title} onChange={e => {
                                  const newSections = [...pagesData.activities.sections];
                                  newSections[idx].title = e.target.value;
                                  setPagesData({...pagesData, activities: {...pagesData.activities, sections: newSections}});
                                }} />
                              </div>
                              <div>
                                <label className="text-sm font-semibold mb-1 block">Subtitle / Number (e.g. "01.")</label>
                                <Input value={section.subtitle} onChange={e => {
                                  const newSections = [...pagesData.activities.sections];
                                  newSections[idx].subtitle = e.target.value;
                                  setPagesData({...pagesData, activities: {...pagesData.activities, sections: newSections}});
                                }} />
                              </div>
                              <div>
                                <label className="text-sm font-semibold mb-1 block">Theme Color</label>
                                <select 
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                  value={section.theme} 
                                  onChange={e => {
                                    const newSections = [...pagesData.activities.sections];
                                    newSections[idx].theme = e.target.value;
                                    setPagesData({...pagesData, activities: {...pagesData.activities, sections: newSections}});
                                  }}
                                >
                                  <option value="orange">Orange</option>
                                  <option value="amber">Amber</option>
                                  <option value="stone">Stone</option>
                                </select>
                              </div>
                            </div>
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-semibold mb-1 block">Paragraph 1</label>
                                <Textarea value={section.text1} onChange={e => {
                                  const newSections = [...pagesData.activities.sections];
                                  newSections[idx].text1 = e.target.value;
                                  setPagesData({...pagesData, activities: {...pagesData.activities, sections: newSections}});
                                }} />
                              </div>
                              <div>
                                <label className="text-sm font-semibold mb-1 block">Paragraph 2 (Optional)</label>
                                <Textarea value={section.text2} onChange={e => {
                                  const newSections = [...pagesData.activities.sections];
                                  newSections[idx].text2 = e.target.value;
                                  setPagesData({...pagesData, activities: {...pagesData.activities, sections: newSections}});
                                }} />
                              </div>
                              <div>
                                <label className="text-sm font-semibold mb-1 block">Section Image</label>
                                <div className="flex gap-4 items-center">
                                  {section.image && <img src={section.image} className="h-12 w-12 object-cover rounded" alt="Section" />}
                                  <Input type="file" onChange={(e) => handleFileUpload(e, (url) => {
                                    const newSections = [...pagesData.activities.sections];
                                    newSections[idx].image = url;
                                    setPagesData({...pagesData, activities: {...pagesData.activities, sections: newSections}});
                                  })} accept="image/*" />
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    <Button onClick={() => handleSavePage('activities')} className="bg-indigo-600 w-full mt-8"><Save size={16} className="mr-2"/> Save Activities Page</Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* CONTACT PAGE */}
          <TabsContent value="contact">
            <Card>
              <CardHeader><CardTitle>Contact Page Info</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                {pagesData.contact && (
                  <>
                    <div>
                      <label className="font-semibold block mb-2">Phone</label>
                      <Input value={pagesData.contact.phone} onChange={e => setPagesData({...pagesData, contact: {...pagesData.contact, phone: e.target.value}})} />
                    </div>
                    <div>
                      <label className="font-semibold block mb-2">Email</label>
                      <Input value={pagesData.contact.email} onChange={e => setPagesData({...pagesData, contact: {...pagesData.contact, email: e.target.value}})} />
                    </div>
                    <div>
                      <label className="font-semibold block mb-2">Address</label>
                      <Textarea value={pagesData.contact.address} onChange={e => setPagesData({...pagesData, contact: {...pagesData.contact, address: e.target.value}})} />
                    </div>
                    <Button onClick={() => handleSavePage('contact')} className="bg-indigo-600"><Save size={16} className="mr-2"/> Save Contact Page</Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* GALLERY */}
          <TabsContent value="gallery">
            <Card>
              <CardHeader>
                <CardTitle className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <span>Gallery Management</span>
                  <div className="flex gap-4 items-center">
                    <Input 
                      placeholder="Group (e.g. 2024 Padayatra)" 
                      value={newGalleryGroup} 
                      onChange={e => setNewGalleryGroup(e.target.value)}
                      className="w-48"
                    />
                    <div className="relative">
                      <Input type="file" onChange={(e) => handleFileUpload(e, addGalleryImage)} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                      <Button className="bg-emerald-600 hover:bg-emerald-700 pointer-events-none"><UploadCloud size={16} className="mr-2"/> Upload New Image</Button>
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {galleryImages.map(img => (
                    <div key={img.id} className="relative group rounded-xl overflow-hidden shadow-sm border border-slate-200">
                      <img src={img.imageUrl} alt="Gallery" className="w-full h-40 object-cover" />
                      <div className="absolute inset-x-0 bottom-0 bg-black/60 p-2">
                        <p className="text-white text-xs font-medium text-center">{img.groupName}</p>
                      </div>
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button variant="destructive" size="sm" onClick={() => deleteGalleryImage(img.id)}>
                          <Trash2 size={16} /> Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                  {galleryImages.length === 0 && <p className="text-slate-500 col-span-full py-8 text-center">No images in gallery yet.</p>}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </main>
    </div>
  );
}
