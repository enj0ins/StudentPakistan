import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { School, AlertCircle, Loader2, ChevronLeft, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { PAKISTANI_CITIES, GRADES } from "@/lib/constants";

export default function SignupAdmin() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const { toast } = useToast();
  
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Form data
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    name: "",
    schoolName: "",
    city: "",
    address: "",
    contactNumber: "",
    description: "",
    logo: "",
    educationSystems: [] as string[],
    genderType: "",
    grades: [] as string[],
    verificationProof: "",
    securityQuestion: "",
    securityAnswer: "",
  });

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const handleNext = () => {
    if (validateStep()) {
      setStep(step + 1);
      setError("");
    }
  };

  const handleBack = () => {
    setStep(step - 1);
    setError("");
  };

  const validateStep = () => {
    switch (step) {
      case 1:
        if (!formData.username || !formData.password) {
          setError("Username and password are required");
          return false;
        }
        if (formData.password.length < 6) {
          setError("Password must be at least 6 characters");
          return false;
        }
        if (formData.password !== formData.confirmPassword) {
          setError("Passwords do not match");
          return false;
        }
        if (!formData.name) {
          setError("Your name is required");
          return false;
        }
        return true;
      case 2:
        if (!formData.schoolName || !formData.city || !formData.contactNumber) {
          setError("Please fill in all required fields");
          return false;
        }
        return true;
      case 3:
        if (formData.educationSystems.length === 0) {
          setError("Select at least one education system");
          return false;
        }
        if (!formData.genderType) {
          setError("Select gender type for your school");
          return false;
        }
        if (formData.grades.length === 0) {
          setError("Select at least one grade");
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const toggleEducationSystem = (system: string) => {
    setFormData((prev) => ({
      ...prev,
      educationSystems: prev.educationSystems.includes(system)
        ? prev.educationSystems.filter((s) => s !== system)
        : [...prev.educationSystems, system],
    }));
  };

  const toggleGrade = (grade: string) => {
    setFormData((prev) => ({
      ...prev,
      grades: prev.grades.includes(grade)
        ? prev.grades.filter((g) => g !== grade)
        : [...prev.grades, grade],
    }));
  };

  const handleSubmit = async () => {
    setError("");
    setIsLoading(true);

    try {
      const data = await apiRequest("POST", "/api/auth/signup-admin", formData);
      login(data.user);
      toast({
        title: "School Registered Successfully!",
        description: `Your school join code is: ${data.school.joinCode}`,
        duration: 10000,
      });
      setLocation("/admin/dashboard");
    } catch (err: any) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setLanguage(language === "en" ? "ur" : "en")}
          data-testid="button-language-toggle"
        >
          {language === "en" ? "اردو" : "English"}
        </Button>
      </div>

      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            {step > 1 && (
              <Button variant="ghost" size="icon" onClick={handleBack} data-testid="button-back">
                <ChevronLeft className="h-5 w-5" />
              </Button>
            )}
            <div className="flex-1">
              <CardTitle className="text-2xl">
                School Admin Registration - Step {step} of {totalSteps}
              </CardTitle>
              <CardDescription className="mt-1">
                {step === 1 && "Create your admin account"}
                {step === 2 && "School information"}
                {step === 3 && "School configuration"}
                {step === 4 && "Verification & security"}
              </CardDescription>
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Step 1: Account Creation */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your Full Name *</Label>
                <Input
                  id="name"
                  placeholder="Admin name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  data-testid="input-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username *</Label>
                <Input
                  id="username"
                  placeholder="Choose a unique username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  data-testid="input-username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  data-testid="input-password"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  data-testid="input-confirm-password"
                />
              </div>
              <Button onClick={handleNext} className="w-full" data-testid="button-next">
                {t("next")}
              </Button>
            </div>
          )}

          {/* Step 2: School Information */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="schoolName">School Name *</Label>
                <Input
                  id="schoolName"
                  placeholder="Full name of your school"
                  value={formData.schoolName}
                  onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                  data-testid="input-school-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Select value={formData.city} onValueChange={(value) => setFormData({ ...formData, city: value })}>
                  <SelectTrigger id="city" data-testid="select-city">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {PAKISTANI_CITIES.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address (Optional)</Label>
                <Textarea
                  id="address"
                  placeholder="Complete address of your school"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={3}
                  data-testid="input-address"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactNumber">Contact Number *</Label>
                <Input
                  id="contactNumber"
                  placeholder="+92-XXX-XXXXXXX"
                  value={formData.contactNumber}
                  onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                  data-testid="input-contact-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">School Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of your school..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  data-testid="input-description"
                />
              </div>
              <Button onClick={handleNext} className="w-full" data-testid="button-next">
                {t("next")}
              </Button>
            </div>
          )}

          {/* Step 3: School Configuration */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Education System(s) *</Label>
                <div className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="matric"
                      checked={formData.educationSystems.includes("matric")}
                      onCheckedChange={() => toggleEducationSystem("matric")}
                      data-testid="checkbox-matric"
                    />
                    <label htmlFor="matric" className="text-sm font-medium cursor-pointer">
                      Matric
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="o-levels"
                      checked={formData.educationSystems.includes("o-levels")}
                      onCheckedChange={() => toggleEducationSystem("o-levels")}
                      data-testid="checkbox-o-levels"
                    />
                    <label htmlFor="o-levels" className="text-sm font-medium cursor-pointer">
                      O Levels
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="genderType">Gender Type *</Label>
                <Select value={formData.genderType} onValueChange={(value) => setFormData({ ...formData, genderType: value })}>
                  <SelectTrigger id="genderType" data-testid="select-gender-type">
                    <SelectValue placeholder="Select gender type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="co-ed">Co-Education</SelectItem>
                    <SelectItem value="boys">Boys Only</SelectItem>
                    <SelectItem value="girls">Girls Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Grades/Classes Offered *</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {GRADES.map((grade) => (
                    <Button
                      key={grade}
                      variant={formData.grades.includes(grade) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleGrade(grade)}
                      data-testid={`button-grade-${grade}`}
                    >
                      {grade}
                    </Button>
                  ))}
                </div>
              </div>

              <Button onClick={handleNext} className="w-full" data-testid="button-next">
                {t("next")}
              </Button>
            </div>
          )}

          {/* Step 4: Verification & Security */}
          {step === 4 && (
            <div className="space-y-4">
              <Alert>
                <School className="h-4 w-4" />
                <AlertDescription>
                  After registration, you'll receive a unique 6-character join code that students can use to join your school.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="verificationProof">Verification Proof (Optional)</Label>
                <Input
                  id="verificationProof"
                  placeholder="Registration number or document ID"
                  value={formData.verificationProof}
                  onChange={(e) => setFormData({ ...formData, verificationProof: e.target.value })}
                  data-testid="input-verification-proof"
                />
                <p className="text-xs text-muted-foreground">
                  Provide government registration number for faster verification
                </p>
              </div>

              <Button
                onClick={handleSubmit}
                className="w-full"
                disabled={isLoading}
                data-testid="button-finish"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating School...
                  </>
                ) : (
                  "Create School Account"
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
