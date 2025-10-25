import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GraduationCap, AlertCircle, Loader2, X, ChevronLeft } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { PAKISTANI_CITIES, GRADES, ALL_BOARDS, COMMON_SUBJECTS, MATRIC_SUBJECTS, O_LEVELS_SUBJECTS, SECURITY_QUESTIONS } from "@/lib/constants";

export default function SignupStudent() {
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
    age: "",
    city: "",
    grade: "",
    educationSystem: "",
    board: "",
    subjects: [] as string[],
    profilePicture: "",
    schoolId: "",
    securityQuestion: "",
    securityAnswer: "",
  });

  const totalSteps = 6;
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
        return true;
      case 2:
        if (!formData.name || !formData.age || !formData.city) {
          setError("Please fill in all required fields");
          return false;
        }
        return true;
      case 3:
        return true; // School selection is optional
      case 4:
        if (!formData.grade || !formData.educationSystem || !formData.board) {
          setError("Please complete all education details");
          return false;
        }
        return true;
      case 5:
        if (formData.subjects.length === 0) {
          setError("Please select at least one subject");
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleAddSubject = (subject: string) => {
    if (!formData.subjects.includes(subject)) {
      setFormData({ ...formData, subjects: [...formData.subjects, subject] });
    }
  };

  const handleRemoveSubject = (subject: string) => {
    setFormData({
      ...formData,
      subjects: formData.subjects.filter((s) => s !== subject),
    });
  };

  const handleSubmit = async () => {
    setError("");
    setIsLoading(true);

    try {
      const data = await apiRequest("POST", "/api/auth/signup", {
        ...formData,
        role: "student",
        age: parseInt(formData.age),
      });
      login(data.user);
      toast({
        title: "Welcome to Student Pakistan!",
        description: "Your account has been created successfully",
      });
      setLocation("/home");
    } catch (err: any) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getSuggestedSubjects = () => {
    if (formData.educationSystem === "matric") {
      return [...MATRIC_SUBJECTS.compulsory, ...MATRIC_SUBJECTS.science, ...MATRIC_SUBJECTS.computerScience];
    } else if (formData.educationSystem === "o-levels") {
      return [...O_LEVELS_SUBJECTS.compulsory, ...O_LEVELS_SUBJECTS.sciences, ...O_LEVELS_SUBJECTS.humanities];
    }
    return COMMON_SUBJECTS;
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

      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            {step > 1 && (
              <Button variant="ghost" size="icon" onClick={handleBack} data-testid="button-back">
                <ChevronLeft className="h-5 w-5" />
              </Button>
            )}
            <div className="flex-1">
              <CardTitle className="text-2xl">
                Student Registration - Step {step} of {totalSteps}
              </CardTitle>
              <CardDescription className="mt-1">
                {step === 1 && "Create your account"}
                {step === 2 && "Tell us about yourself"}
                {step === 3 && "Select your school (optional)"}
                {step === 4 && "Education details"}
                {step === 5 && "Choose your subjects"}
                {step === 6 && "Complete your profile"}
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

          {/* Step 1: Username & Password */}
          {step === 1 && (
            <div className="space-y-4">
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

          {/* Step 2: Personal Info */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  data-testid="input-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="Your age"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  min="5"
                  max="25"
                  data-testid="input-age"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Select value={formData.city} onValueChange={(value) => setFormData({ ...formData, city: value })}>
                  <SelectTrigger id="city" data-testid="select-city">
                    <SelectValue placeholder="Select your city" />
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
              <Button onClick={handleNext} className="w-full" data-testid="button-next">
                {t("next")}
              </Button>
            </div>
          )}

          {/* Step 3: School Selection */}
          {step === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                If your school is registered on Student Pakistan, you can join using their school code.
                Otherwise, you can skip this step and join later.
              </p>
              <div className="space-y-2">
                <Label htmlFor="schoolCode">School Join Code (Optional)</Label>
                <Input
                  id="schoolCode"
                  placeholder="Enter 6-character school code"
                  maxLength={6}
                  value={formData.schoolId}
                  onChange={(e) => setFormData({ ...formData, schoolId: e.target.value.toUpperCase() })}
                  data-testid="input-school-code"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleNext} className="flex-1" data-testid="button-skip">
                  {t("skip")} - Join School Later
                </Button>
                <Button onClick={handleNext} className="flex-1" data-testid="button-next">
                  {t("next")}
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Education System & Board */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="grade">Grade/Class *</Label>
                <Select value={formData.grade} onValueChange={(value) => setFormData({ ...formData, grade: value })}>
                  <SelectTrigger id="grade" data-testid="select-grade">
                    <SelectValue placeholder="Select your grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {GRADES.map((grade) => (
                      <SelectItem key={grade} value={grade}>
                        {grade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="educationSystem">Education System *</Label>
                <Select
                  value={formData.educationSystem}
                  onValueChange={(value) => setFormData({ ...formData, educationSystem: value, board: "" })}
                >
                  <SelectTrigger id="educationSystem" data-testid="select-education-system">
                    <SelectValue placeholder="Select education system" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="matric">Matric</SelectItem>
                    <SelectItem value="o-levels">O Levels</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {formData.educationSystem && (
                <div className="space-y-2">
                  <Label htmlFor="board">Board *</Label>
                  <Select value={formData.board} onValueChange={(value) => setFormData({ ...formData, board: value })}>
                    <SelectTrigger id="board" data-testid="select-board">
                      <SelectValue placeholder="Select your board" />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_BOARDS.filter((b) =>
                        formData.educationSystem === "o-levels"
                          ? b.province === "Private"
                          : b.province !== "Private"
                      ).map((board) => (
                        <SelectItem key={board.name} value={board.name}>
                          {board.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <Button onClick={handleNext} className="w-full" data-testid="button-next">
                {t("next")}
              </Button>
            </div>
          )}

          {/* Step 5: Subjects */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <Label>Your Subjects *</Label>
                <div className="flex flex-wrap gap-2 mt-2 min-h-[40px] p-2 border rounded-md">
                  {formData.subjects.length === 0 ? (
                    <span className="text-sm text-muted-foreground">No subjects selected</span>
                  ) : (
                    formData.subjects.map((subject) => (
                      <Badge key={subject} variant="secondary" className="gap-1" data-testid={`badge-subject-${subject}`}>
                        {subject}
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-destructive"
                          onClick={() => handleRemoveSubject(subject)}
                        />
                      </Badge>
                    ))
                  )}
                </div>
              </div>
              <div>
                <Label>Select from suggested subjects:</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {getSuggestedSubjects().map((subject) => (
                    <Button
                      key={subject}
                      variant={formData.subjects.includes(subject) ? "default" : "outline"}
                      size="sm"
                      onClick={() =>
                        formData.subjects.includes(subject)
                          ? handleRemoveSubject(subject)
                          : handleAddSubject(subject)
                      }
                      data-testid={`button-subject-${subject}`}
                    >
                      {subject}
                    </Button>
                  ))}
                </div>
              </div>
              <Button onClick={handleNext} className="w-full" data-testid="button-next">
                {t("next")}
              </Button>
            </div>
          )}

          {/* Step 6: Security Question & Profile Picture */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="securityQuestion">Security Question (Optional)</Label>
                <Select
                  value={formData.securityQuestion}
                  onValueChange={(value) => setFormData({ ...formData, securityQuestion: value })}
                >
                  <SelectTrigger id="securityQuestion" data-testid="select-security-question">
                    <SelectValue placeholder="Choose a security question" />
                  </SelectTrigger>
                  <SelectContent>
                    {SECURITY_QUESTIONS.map((question) => (
                      <SelectItem key={question} value={question}>
                        {question}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {formData.securityQuestion && (
                <div className="space-y-2">
                  <Label htmlFor="securityAnswer">Your Answer</Label>
                  <Input
                    id="securityAnswer"
                    placeholder="Answer to your security question"
                    value={formData.securityAnswer}
                    onChange={(e) => setFormData({ ...formData, securityAnswer: e.target.value })}
                    data-testid="input-security-answer"
                  />
                </div>
              )}
              <Button
                onClick={handleSubmit}
                className="w-full"
                disabled={isLoading}
                data-testid="button-finish"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  t("finish")
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
