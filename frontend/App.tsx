import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

const BASE = 'https://cf516a39a8ef.ngrok-free.app/backend//ToDoServlet';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await fetch(BASE);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setTodos(data);
    } catch (error) {
      console.error('Error fetching todos:', error);
      Alert.alert('Error', 'Failed to fetch todos');
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    if (!newTodo.trim()) return;

    const todoData = {
      title: newTodo,
      completed: false
    };

    try {
      const response = await fetch(BASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(todoData),
      });

      if (response.ok) {
        setNewTodo('');
        fetchTodos();
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error adding todo:', error);
      Alert.alert('Error', 'Failed to add todo');
    }
  };

  const toggleTodo = async (todo: Todo) => {
    const todoData = {
      id: todo.id,
      title: todo.title,
      completed: !todo.completed
    };

    try {
      const response = await fetch(BASE, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(todoData),
      });

      if (response.ok) {
        fetchTodos();
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error updating todo:', error);
      Alert.alert('Error', 'Failed to update todo');
    }
  };

  const deleteTodo = async (id: number) => {
    // console.log('Deleting todo with ID:', id);
    
    try {
      const response = await fetch(`${BASE}?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      // console.log('Delete response status:', response.status);
      
      if (response.ok) {
        console.log('Todo deleted successfully');
        fetchTodos();
      } else {
        const errorText = await response.text();
        console.log('Delete error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
      Alert.alert('Error', 'Failed to delete todo');
    }
  };

  const renderTodo = ({ item }: { item: Todo }) => (
    <View style={styles.todoItem}>
      <TouchableOpacity 
        onPress={() => toggleTodo(item)} 
        style={styles.todoContent}
        activeOpacity={0.7}
      >
        <View style={styles.checkboxContainer}>
          <View style={[styles.checkbox, item.completed && styles.checkboxCompleted]}>
            {item.completed && <Text style={styles.checkmark}>✓</Text>}
          </View>
        </View>
        <View style={styles.todoTextContainer}>
          <Text style={[styles.todoText, item.completed && styles.completedText]}>
            {item.title}
          </Text>
          <View style={styles.statusContainer}>
            <Text style={[styles.statusText, item.completed && styles.statusCompleted]}>
              {item.completed ? '✓ Completed' : '○ Pending'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
      <TouchableOpacity 
        onPress={() => deleteTodo(item.id)} 
        style={styles.deleteButton}
        activeOpacity={0.8}
      >
        <Text style={styles.deleteText}>🗑</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Loading your todos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>To Do🗒️</Text>
        <Text>
          <Text style={styles.subtitlePending}>
            {todos.filter(todo => !todo.completed).length} pending
          </Text>
          <Text style={styles.subtitle}> , </Text>
          <Text style={styles.subtitleComplete}>
            {todos.filter(todo => todo.completed).length} completed
          </Text>
        </Text>
      </View>
      
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={newTodo}
            onChangeText={setNewTodo}
            placeholder="What needs to be done?"
            placeholderTextColor="#7e65a1ff"
            onSubmitEditing={addTodo}
          />
        </View>
        <TouchableOpacity 
          style={[styles.addButton, !newTodo.trim() && styles.addButtonDisabled]} 
          onPress={addTodo}
          disabled={!newTodo.trim()}
          activeOpacity={0.8}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={todos}
        renderItem={renderTodo}
        keyExtractor={(item) => item.id.toString()}
        style={styles.todoList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyText}>No tasks yet</Text>
            <Text style={styles.emptySubtext}>Add your first task above to get started!</Text>
          </View>
        }
      />
    </View>
  );
}


const PALETTE = {
  bg:        '#0B1220',  
  surface:   '#0F172A',  
  surfaceHi: '#111827',  
  text:      '#E5E7EB',  
  textMute:  '#9CA3AF',  
  border:    'rgba(255,255,255,0.08)',
  primary:   '#3B82F6',  
  primaryHi: '#60A5FA',
  success:   '#22C55E',  
  warn:      '#F59E0B',  
  dangerBg:  'rgba(239, 68, 68, 0.12)', 
  dangerBd:  'rgba(239, 68, 68, 0.35)',
};

const styles = StyleSheet.create({

  subtitlePending: {
    fontSize: 14,
    color: PALETTE.warn,
    fontWeight: '500',
  },
  subtitleComplete: {
    fontSize: 14,
    color: PALETTE.success,
    fontWeight: '500',
  },

  container: {
    flex: 1,
    backgroundColor: PALETTE.bg,
    paddingTop: 60,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: PALETTE.surface,
  },

  loadingText: {
    marginTop: 12,
    color: PALETTE.textMute,
    fontSize: 16,
    fontWeight: '500',
  },

  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.border,
    backgroundColor: PALETTE.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },

  title: {
    fontSize: 32,
    fontWeight: '700',
    color: PALETTE.text,
    marginBottom: 2,
    marginTop: 8,
  },

  subtitle: {
    fontSize: 14,
    color: PALETTE.textMute,
    fontWeight: '500',
  },

  inputContainer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: 'transparent',
    gap: 12,
  },

  inputWrapper: {
    flex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 1,
  },

  input: {
    backgroundColor: PALETTE.surfaceHi,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: PALETTE.text,
    fontWeight: '500',
  },

  addButton: {
    backgroundColor: PALETTE.primary,
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },

  addButtonDisabled: {
    backgroundColor: PALETTE.primaryHi,
    opacity: 0.6,
  },

  addButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },

  todoList: {
    flex: 1,
    backgroundColor: 'transparent',
  },

  todoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PALETTE.surfaceHi,
    marginHorizontal: 20,
    marginVertical: 6,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: PALETTE.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },

  todoContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  checkboxContainer: {
    marginRight: 12,
  },

  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: PALETTE.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: PALETTE.surface,
  },

  checkboxCompleted: {
    backgroundColor: PALETTE.success,
    borderColor: PALETTE.success,
  },

  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  todoTextContainer: {
    flex: 1,
  },

  todoText: {
    fontSize: 16,
    fontWeight: '600',
    color: PALETTE.text,
    lineHeight: 20,
  },

  completedText: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },

  statusContainer: {
    marginTop: 4,
  },

  statusText: {
    fontSize: 12,
    color: PALETTE.warn,
    fontWeight: '500',
  },

  statusCompleted: {
    color: PALETTE.success,
  },

  deleteButton: {
    backgroundColor: PALETTE.dangerBg,
    padding: 8,
    borderRadius: 8,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: PALETTE.dangerBd,
  },

  deleteText: {
    fontSize: 14,
    color: '#EF4444', 
    fontWeight: '700',
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },

  emptyIcon: {
    fontSize: 40, 
    marginBottom: 16,
    color: PALETTE.textMute,
  },

  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: PALETTE.text,
    marginBottom: 8,
  },

  emptySubtext: {
    fontSize: 14,
    color: PALETTE.textMute,
    textAlign: 'center',
    lineHeight: 20,
  },
});