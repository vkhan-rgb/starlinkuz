import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Users, 
  FileText, 
  DollarSign, 
  Star, 
  Package, 
  Shield,
  CheckCircle, 
  XCircle, 
  Clock,
  Edit,
  Trash2,
  Plus,
  Eye,
  Filter
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface User {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  role: string;
  status: string;
  balance: string;
  createdAt: string;
}

interface Transaction {
  id: string;
  userId: string;
  amount: string;
  status: string;
  receiptUrl?: string;
  adminNote?: string;
  createdAt: string;
  user?: User;
}

interface Review {
  id: string;
  userId: string;
  productId?: string;
  rating: number;
  title: string;
  content: string;
  status: string;
  moderatorNote?: string;
  autoModerationScore?: number;
  createdAt: string;
  user?: User;
}

interface Document {
  id: string;
  title: string;
  content: string;
  fileUrl?: string;
  status: string;
  displayOrder: number;
  createdAt: string;
}

interface Product {
  id: string;
  name: string;
  description?: string;
  price: string;
  isActive: boolean;
  createdAt: string;
}

interface LicenseAgreement {
  id: string;
  title: string;
  content: string;
  version: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminPanel() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication and admin role
  useEffect(() => {
    const checkAccess = async () => {
      setIsLoading(true);
      
      if (!isAuthenticated || !user) {
        setIsDemoMode(true);
        setIsLoading(false);
        return;
      }
      
      // Check if user has admin or moderator role
      if (user.role !== 'admin' && user.role !== 'moderator') {
        setIsDemoMode(true);
        toast({
          title: "Access Denied",
          description: "You don't have permission to access the admin panel",
          variant: "destructive"
        });
      } else {
        setIsDemoMode(false);
      }
      
      setIsLoading(false);
    };
    
    checkAccess();
  }, [isAuthenticated, user, toast]);

  // Demo data for testing UI when not authenticated
  const demoUsers: User[] = [
    {
      id: 'demo-1',
      email: 'user1@demo.test',
      phone: '+998901234567',
      fullName: 'Алиса Иванова',
      role: 'user',
      status: 'active',
      balance: '15000.00',
      createdAt: new Date().toISOString()
    },
    {
      id: 'demo-2', 
      email: 'user2@demo.test',
      phone: '+998901234568',
      fullName: 'Виктор Петров',
      role: 'user',
      status: 'active',
      balance: '8500.00',
      createdAt: new Date().toISOString()
    }
  ];

  const demoTransactions: Transaction[] = [
    {
      id: 'demo-t1',
      userId: 'demo-1',
      amount: '5000.00',
      status: 'pending',
      receiptUrl: undefined,
      adminNote: undefined,
      createdAt: new Date().toISOString(),
      user: demoUsers[0]
    }
  ];

  const demoReviews: Review[] = [
    {
      id: 'demo-r1',
      userId: 'demo-1',
      productId: undefined,
      rating: 5,
      title: 'Отличный сервис!',
      content: 'Очень быстрый интернет, стабильное соединение. Рекомендую всем!',
      status: 'pending',
      moderatorNote: undefined,
      autoModerationScore: 85,
      createdAt: new Date().toISOString(),
      user: demoUsers[0]
    }
  ];

  // Queries - always enabled if not in demo mode to load overview stats
  const { data: users = isDemoMode ? demoUsers : [] } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
    enabled: !isDemoMode,
  });

  const { data: transactions = isDemoMode ? demoTransactions : [] } = useQuery<Transaction[]>({
    queryKey: ['/api/admin/transactions'],
    enabled: !isDemoMode,
  });

  const { data: reviews = isDemoMode ? demoReviews : [] } = useQuery<Review[]>({
    queryKey: ['/api/admin/reviews'],
    enabled: !isDemoMode,
  });

  const { data: documents = [] } = useQuery<Document[]>({
    queryKey: ['/api/admin/documents'],
    enabled: !isDemoMode,
  });

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ['/api/admin/products'],
    enabled: !isDemoMode,
  });

  const { data: licenses = [] } = useQuery<LicenseAgreement[]>({
    queryKey: ['/api/admin/license'],
    enabled: !isDemoMode,
  });

  // Mutations - disabled in demo mode
  const updateTransactionStatus = useMutation({
    mutationFn: async ({ id, status, note }: { id: string; status: string; note?: string }) => {
      if (isDemoMode) {
        throw new Error('Actions are disabled in demo mode');
      }
      return await apiRequest('PUT', `/api/admin/transactions/${id}/status`, { status, note });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      toast({ title: t.success, description: 'Transaction status updated successfully' });
    },
    onError: (error: any) => {
      toast({ title: t.error, description: error.message, variant: 'destructive' });
    }
  });

  const updateReviewStatus = useMutation({
    mutationFn: async ({ id, status, note }: { id: string; status: string; note?: string }) => {
      if (isDemoMode) {
        throw new Error('Actions are disabled in demo mode');
      }
      return await apiRequest('PUT', `/api/admin/reviews/${id}/status`, { status, note });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/reviews'] });
      toast({ title: t.success, description: 'Review status updated successfully' });
    },
    onError: (error: any) => {
      toast({ title: t.error, description: error.message, variant: 'destructive' });
    }
  });

  const createDocument = useMutation({
    mutationFn: async (data: Partial<Document>) => {
      if (isDemoMode) {
        throw new Error('Actions are disabled in demo mode');
      }
      return await apiRequest('POST', '/api/admin/documents', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/documents'] });
      toast({ title: t.success, description: 'Document created successfully' });
      setIsEditDialogOpen(false);
      setEditingItem(null);
    },
    onError: (error: any) => {
      toast({ title: t.error, description: error.message, variant: 'destructive' });
    }
  });

  const updateDocument = useMutation({
    mutationFn: async ({ id, ...data }: Partial<Document> & { id: string }) => {
      if (isDemoMode) {
        throw new Error('Actions are disabled in demo mode');
      }
      return await apiRequest('PUT', `/api/admin/documents/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/documents'] });
      toast({ title: t.success, description: 'Document updated successfully' });
      setIsEditDialogOpen(false);
      setEditingItem(null);
    },
    onError: (error: any) => {
      toast({ title: t.error, description: error.message, variant: 'destructive' });
    }
  });

  const createProduct = useMutation({
    mutationFn: async (data: Partial<Product>) => {
      if (isDemoMode) {
        throw new Error('Actions are disabled in demo mode');
      }
      return await apiRequest('POST', '/api/admin/products', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/products'] });
      toast({ title: t.success, description: 'Product created successfully' });
      setIsEditDialogOpen(false);
      setEditingItem(null);
    },
    onError: (error: any) => {
      toast({ title: t.error, description: error.message, variant: 'destructive' });
    }
  });

  const getStatusBadge = (status: string, type: 'transaction' | 'review' | 'document' | 'user') => {
    const getVariant = () => {
      switch (status) {
        case 'approved':
        case 'active':
          return 'default';
        case 'pending':
          return 'secondary';
        case 'rejected':
        case 'hidden':
        case 'suspended':
          return 'destructive';
        default:
          return 'outline';
      }
    };

    const getIcon = () => {
      switch (status) {
        case 'approved':
        case 'active':
          return <CheckCircle className="w-3 h-3 mr-1" />;
        case 'pending':
          return <Clock className="w-3 h-3 mr-1" />;
        case 'rejected':
        case 'hidden':
        case 'suspended':
          return <XCircle className="w-3 h-3 mr-1" />;
        default:
          return null;
      }
    };

    return (
      <Badge variant={getVariant()} className="flex items-center w-fit">
        {getIcon()}
        {status}
      </Badge>
    );
  };

  const handleEditItem = (item: any, type: string) => {
    setEditingItem({ ...item, type });
    setIsEditDialogOpen(true);
  };

  const renderOverview = () => {
    const stats = [
      {
        title: 'Total Users',
        value: users.length,
        icon: Users,
        description: 'Registered users'
      },
      {
        title: 'Pending Transactions',
        value: transactions.filter(t => t.status === 'pending').length,
        icon: DollarSign,
        description: 'Awaiting approval'
      },
      {
        title: 'Pending Reviews',
        value: reviews.filter(r => r.status === 'pending').length,
        icon: Star,
        description: 'Awaiting moderation'
      },
      {
        title: 'Active Products',
        value: products.filter(p => p.isActive).length,
        icon: Package,
        description: 'Available for sale'
      }
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-gray-900/50 border-blue-500/30 hover:border-blue-400/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-200">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <p className="text-xs text-gray-400">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  const renderTransactions = () => (
    <Card className="bg-gray-900/50 border-blue-500/30">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-blue-400" />
          Transaction Management
        </CardTitle>
        <CardDescription className="text-gray-400">
          Review and approve user balance top-ups
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-gray-700">
              <TableHead className="text-gray-300">User</TableHead>
              <TableHead className="text-gray-300">Amount</TableHead>
              <TableHead className="text-gray-300">Status</TableHead>
              <TableHead className="text-gray-300">Date</TableHead>
              <TableHead className="text-gray-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction) => (
              <TableRow key={transaction.id} className="border-gray-700">
                <TableCell className="text-gray-200">
                  {transaction.user?.fullName || transaction.userId}
                </TableCell>
                <TableCell className="text-gray-200">{transaction.amount} ₽</TableCell>
                <TableCell>{getStatusBadge(transaction.status, 'transaction')}</TableCell>
                <TableCell className="text-gray-400">
                  {new Date(transaction.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  {transaction.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => updateTransactionStatus.mutate({
                          id: transaction.id,
                          status: 'approved'
                        })}
                        disabled={updateTransactionStatus.isPending}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => updateTransactionStatus.mutate({
                          id: transaction.id,
                          status: 'rejected',
                          note: 'Rejected by admin'
                        })}
                        disabled={updateTransactionStatus.isPending}
                      >
                        <XCircle className="w-3 h-3 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderReviews = () => (
    <Card className="bg-gray-900/50 border-blue-500/30">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Star className="h-5 w-5 text-blue-400" />
          Review Moderation
        </CardTitle>
        <CardDescription className="text-gray-400">
          Moderate user reviews and feedback
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-gray-700">
              <TableHead className="text-gray-300">User</TableHead>
              <TableHead className="text-gray-300">Title</TableHead>
              <TableHead className="text-gray-300">Rating</TableHead>
              <TableHead className="text-gray-300">Status</TableHead>
              <TableHead className="text-gray-300">Date</TableHead>
              <TableHead className="text-gray-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.map((review) => (
              <TableRow key={review.id} className="border-gray-700">
                <TableCell className="text-gray-200">
                  {review.user?.fullName || review.userId}
                </TableCell>
                <TableCell className="text-gray-200 max-w-xs truncate">
                  {review.title}
                </TableCell>
                <TableCell className="text-gray-200">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-600'
                        }`}
                      />
                    ))}
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(review.status, 'review')}</TableCell>
                <TableCell className="text-gray-400">
                  {new Date(review.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  {review.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => updateReviewStatus.mutate({
                          id: review.id,
                          status: 'approved'
                        })}
                        disabled={updateReviewStatus.isPending}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => updateReviewStatus.mutate({
                          id: review.id,
                          status: 'rejected',
                          note: 'Inappropriate content'
                        })}
                        disabled={updateReviewStatus.isPending}
                      >
                        <XCircle className="w-3 h-3 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderEditDialog = () => {
    if (!editingItem) return null;

    const { type } = editingItem;

    return (
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-gray-900 border-blue-500/30 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingItem.id ? `Edit ${type}` : `Create ${type}`}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {editingItem.id ? `Update the ${type} information` : `Create a new ${type}`}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {type === 'document' && (
              <>
                <div>
                  <Label htmlFor="title" className="text-gray-200">Title</Label>
                  <Input
                    id="title"
                    value={editingItem.title || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                    className="bg-gray-800 border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="content" className="text-gray-200">Content</Label>
                  <Textarea
                    id="content"
                    value={editingItem.content || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, content: e.target.value })}
                    rows={6}
                    className="bg-gray-800 border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="status" className="text-gray-200">Status</Label>
                  <Select
                    value={editingItem.status || 'active'}
                    onValueChange={(value) => setEditingItem({ ...editingItem, status: value })}
                  >
                    <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
            
            {type === 'product' && (
              <>
                <div>
                  <Label htmlFor="name" className="text-gray-200">Product Name</Label>
                  <Input
                    id="name"
                    value={editingItem.name || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    className="bg-gray-800 border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="description" className="text-gray-200">Description</Label>
                  <Textarea
                    id="description"
                    value={editingItem.description || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                    rows={3}
                    className="bg-gray-800 border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="price" className="text-gray-200">Price (₽)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={editingItem.price || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, price: e.target.value })}
                    className="bg-gray-800 border-gray-600 text-white"
                  />
                </div>
              </>
            )}
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setEditingItem(null);
              }}
              className="border-gray-600 text-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (type === 'document') {
                  if (editingItem.id) {
                    updateDocument.mutate(editingItem);
                  } else {
                    createDocument.mutate(editingItem);
                  }
                } else if (type === 'product') {
                  createProduct.mutate(editingItem);
                }
              }}
              disabled={createDocument.isPending || updateDocument.isPending || createProduct.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {editingItem.id ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Admin Panel
            </h1>
            {isDemoMode && (
              <Badge variant="secondary" className="bg-orange-600/20 text-orange-300 border border-orange-500/30">
                Demo Mode
              </Badge>
            )}
          </div>
          <p className="text-gray-400">
            {isDemoMode 
              ? "Demo interface - showing sample data for preview"
              : "Manage users, transactions, reviews, and content"
            }
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 bg-gray-900/50 border border-blue-500/30">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-gray-300"
            >
              <Shield className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="transactions"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-gray-300"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Transactions
            </TabsTrigger>
            <TabsTrigger 
              value="reviews"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-gray-300"
            >
              <Star className="w-4 h-4 mr-2" />
              Reviews
            </TabsTrigger>
            <TabsTrigger 
              value="documents"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-gray-300"
            >
              <FileText className="w-4 h-4 mr-2" />
              Documents
            </TabsTrigger>
            <TabsTrigger 
              value="products"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-gray-300"
            >
              <Package className="w-4 h-4 mr-2" />
              Products
            </TabsTrigger>
            <TabsTrigger 
              value="users"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-gray-300"
            >
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {renderOverview()}
          </TabsContent>

          <TabsContent value="transactions">
            {renderTransactions()}
          </TabsContent>

          <TabsContent value="reviews">
            {renderReviews()}
          </TabsContent>

          <TabsContent value="documents">
            <Card className="bg-gray-900/50 border-blue-500/30">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-white flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-400" />
                    Document Management
                  </CardTitle>
                  <CardDescription className="text-gray-400">
                    Manage company documents and trust materials
                  </CardDescription>
                </div>
                <Button
                  onClick={() => handleEditItem({}, 'document')}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Document
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-700">
                      <TableHead className="text-gray-300">Title</TableHead>
                      <TableHead className="text-gray-300">Status</TableHead>
                      <TableHead className="text-gray-300">Order</TableHead>
                      <TableHead className="text-gray-300">Date</TableHead>
                      <TableHead className="text-gray-300">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.map((doc) => (
                      <TableRow key={doc.id} className="border-gray-700">
                        <TableCell className="text-gray-200">{doc.title}</TableCell>
                        <TableCell>{getStatusBadge(doc.status, 'document')}</TableCell>
                        <TableCell className="text-gray-200">{doc.displayOrder}</TableCell>
                        <TableCell className="text-gray-400">
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditItem(doc, 'document')}
                            className="border-gray-600 text-gray-300 hover:bg-gray-800"
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products">
            <Card className="bg-gray-900/50 border-blue-500/30">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Package className="h-5 w-5 text-blue-400" />
                    Product Management
                  </CardTitle>
                  <CardDescription className="text-gray-400">
                    Manage satellite internet service offerings
                  </CardDescription>
                </div>
                <Button
                  onClick={() => handleEditItem({}, 'product')}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-700">
                      <TableHead className="text-gray-300">Name</TableHead>
                      <TableHead className="text-gray-300">Price</TableHead>
                      <TableHead className="text-gray-300">Status</TableHead>
                      <TableHead className="text-gray-300">Date</TableHead>
                      <TableHead className="text-gray-300">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id} className="border-gray-700">
                        <TableCell className="text-gray-200">{product.name}</TableCell>
                        <TableCell className="text-gray-200">{product.price} ₽</TableCell>
                        <TableCell>
                          {getStatusBadge(product.isActive ? 'active' : 'inactive', 'document')}
                        </TableCell>
                        <TableCell className="text-gray-400">
                          {new Date(product.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditItem(product, 'product')}
                            className="border-gray-600 text-gray-300 hover:bg-gray-800"
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card className="bg-gray-900/50 border-blue-500/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-400" />
                  User Management
                </CardTitle>
                <CardDescription className="text-gray-400">
                  View and manage registered users
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-700">
                      <TableHead className="text-gray-300">Name</TableHead>
                      <TableHead className="text-gray-300">Email</TableHead>
                      <TableHead className="text-gray-300">Phone</TableHead>
                      <TableHead className="text-gray-300">Role</TableHead>
                      <TableHead className="text-gray-300">Status</TableHead>
                      <TableHead className="text-gray-300">Balance</TableHead>
                      <TableHead className="text-gray-300">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id} className="border-gray-700">
                        <TableCell className="text-gray-200">{user.fullName}</TableCell>
                        <TableCell className="text-gray-200">{user.email}</TableCell>
                        <TableCell className="text-gray-200">{user.phone}</TableCell>
                        <TableCell>
                          <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(user.status, 'user')}</TableCell>
                        <TableCell className="text-gray-200">{user.balance} ₽</TableCell>
                        <TableCell className="text-gray-400">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {renderEditDialog()}
      </div>
    </div>
  );
}