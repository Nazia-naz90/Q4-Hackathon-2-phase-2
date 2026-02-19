'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authAPI } from '@/lib/authAPI';
import { toast } from 'sonner';
import { Eye, EyeOff, Leaf } from 'lucide-react';

const formSchema = z.object({
  username: z.string().min(2, {
    message: 'Username must be at least 2 characters.',
  }),
  email: z.string().email({
    message: 'Please enter a valid email address.',
  }),
  password: z.string().min(6, {
    message: 'Password must be at least 6 characters.',
  }),
});

export default function SignupPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      const response = await authAPI.signup(values);

      toast.success('Account created successfully!');
      localStorage.setItem('username', values.username);
      localStorage.setItem('email', values.email);
      router.push('/login');
    } catch (error) {
      console.error('Signup error:', error);
      toast.error(error.response?.data?.detail || 'Failed to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#FDFBF7] to-[#D2E3C8]/30 dark:from-[#1a1a1a] dark:to-[#2d2d2d]">
      {/* Header */}
      <header className="p-4">
        <div className="container mx-auto flex items-center gap-2">
          <Leaf className="w-6 h-6 text-[#4F6F52]" />
          <span className="text-xl font-bold text-[#4F6F52]">Tropical Tasks</span>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl bg-white/80 backdrop-blur border-[#D2E3C8] dark:bg-[#1a1a1a]/80 dark:border-[#D2E3C8]">
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto w-12 h-12 bg-[#86A789]/10 rounded-full flex items-center justify-center mb-2">
              <Leaf className="w-6 h-6 text-[#4F6F52]" />
            </div>
            <CardTitle className="text-2xl font-bold text-[#4F6F52]">Create Account</CardTitle>
            <CardDescription className="text-[#3A3A3A] dark:text-[#86A789]">
              Enter your details to create a new account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[#3A3A3A] dark:text-[#86A789]">Username</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="johndoe" 
                          {...field} 
                          className="bg-white/50 dark:bg-[#1a1a1a]/50 border-[#D2E3C8]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[#3A3A3A] dark:text-[#86A789]">Email</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="john@example.com" 
                          type="email" 
                          {...field} 
                          className="bg-white/50 dark:bg-[#1a1a1a]/50 border-[#D2E3C8]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[#3A3A3A] dark:text-[#86A789]">Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            type={showPassword ? 'text' : 'password'} 
                            placeholder="••••••" 
                            {...field} 
                            className="bg-white/50 dark:bg-[#1a1a1a]/50 border-[#D2E3C8] pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4 text-gray-400" />
                            ) : (
                              <Eye className="h-4 w-4 text-gray-400" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full bg-[#4F6F52] hover:bg-[#4F6F52]/90 shadow-md" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating Account...
                    </>
                  ) : (
                    'Sign Up'
                  )}
                </Button>
              </form>
            </Form>
            <div className="mt-6 text-center text-sm text-[#3A3A3A] dark:text-[#86A789]">
              Already have an account?{' '}
              <a 
                href="/login" 
                className="font-medium text-[#4F6F52] hover:text-[#4F6F52]/80 underline-offset-4 hover:underline"
              >
                Sign in
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}