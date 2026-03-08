import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { collection, getDocs, query, orderBy, limit, startAfter, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import UserForm from './UserForm';
import UserTable from './UserTable';
import styles from './Users.module.css';

const Users = () => {
  const location = useLocation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const getPageContent = () => {
    if (location.pathname.includes('/moderation')) {
      return {
        title: 'Content Moderation',
        subtitle: 'Review and moderate user-generated content',
      };
    } else {
      return {
        title: 'User Management',
        subtitle: 'Manage all users across the platform',
      };
    }
  };

  const pageContent = getPageContent();

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      let q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(50));
      
      if (roleFilter !== 'all') {
        q = query(collection(db, 'users'), where('role', '==', roleFilter), orderBy('createdAt', 'desc'), limit(50));
      }
      
      const querySnapshot = await getDocs(q);
      const usersData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Apply status filter
      let filteredUsers = usersData;
      if (statusFilter !== 'all') {
        const isActive = statusFilter === 'active';
        filteredUsers = usersData.filter(user => user.isActive === isActive);
      }
      
      setUsers(filteredUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = () => {
    setSelectedUser(null);
    setShowAddModal(true);
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setShowEditModal(true);
  };

  const handleCloseModals = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedUser(null);
  };

  const handleUserSaved = () => {
    fetchUsers();
    handleCloseModals();
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone?.includes(searchTerm);
    return matchesSearch;
  });

  if (location.pathname.includes('/moderation')) {
    return (
      <DashboardLayout pageTitle="">
        <div className={styles.container}>
          <h1 className={styles.title}>{pageContent.title}</h1>
          <p className={styles.subtitle}>{pageContent.subtitle}</p>
          
          <div className={styles.content}>
            <p>Content moderation interface coming soon...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>{pageContent.title}</h1>
            <p className={styles.subtitle}>{pageContent.subtitle}</p>
          </div>
          <Button onClick={handleAddUser}>
            Add User
          </Button>
        </div>

        <div className={styles.filters}>
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="all">All Roles</option>
            <option value="customer">Customer</option>
            <option value="seller">Seller</option>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
            <option value="superadmin">Super Admin</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? (
          <div className={styles.loadingContainer}>
            <LoadingSpinner />
            <p>Loading users...</p>
          </div>
        ) : (
          <UserTable 
            users={filteredUsers} 
            onEdit={handleEditUser}
            onRefresh={fetchUsers}
          />
        )}

        {/* Add User Modal */}
        <Modal isOpen={showAddModal} onClose={handleCloseModals} showCloseButton>
          <UserForm 
            onClose={handleCloseModals}
            onSave={handleUserSaved}
          />
        </Modal>

        {/* Edit User Modal */}
        <Modal isOpen={showEditModal} onClose={handleCloseModals} showCloseButton>
          <UserForm 
            user={selectedUser}
            onClose={handleCloseModals}
            onSave={handleUserSaved}
          />
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default Users;
