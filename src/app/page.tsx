"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { HeartPulse, AlertTriangle, Loader2 } from "lucide-react";

import {
  getPersonalizedFirstAidInstructions,
  type PersonalizedFirstAidInstructionsOutput,
} from "@/ai/flows/personalized-first-aid-instructions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  accidentType: z.string({ required_error: "Please select an accident type." }).min(1, "Please select an accident type."),
  ageGroup: z.string({ required_error: "Please select an age group." }).min(1, "Please select an age group."),
  healthFactors: z.string({ required_error: "Please select relevant health factors." }).min(1, "Please select relevant health factors."),
});

const accidentTypes = [
  { value: 'burn', label: 'Burn' },
  { value: 'cut', label: 'Cut or Scrape' },
  { value: 'choking', label: 'Choking' },
  { value: 'fracture', label: 'Suspected Fracture' },
  { value: 'poisoning', label: 'Poisoning' },
  { value: 'drowning', label: 'Drowning Incident' },
  { value: 'electric shock', label: 'Electric Shock' },
  { value: 'allergic reaction', label: 'Allergic Reaction' },
  { value: 'seizure', label: 'Seizure' },
  { value: 'nosebleed', label: 'Nosebleed' },
  { value: 'sprain', label: 'Sprain or Strain' },
];

const ageGroups = [
    { value: 'infant', label: 'Infant (0-1 year)' },
    { value: 'child', label: 'Child (1-12 years)' },
    { value: 'teenager', label: 'Teenager (13-19 years)' },
    { value: 'adult', label: 'Adult (20-59 years)' },
    { value: 'elderly', label: 'Elderly (60+ years)' },
];

const healthFactors = [
    { value: 'none', label: 'None' },
    { value: 'diabetes', label: 'Diabetes' },
    { value: 'asthma', label: 'Asthma' },
    { value: 'heart condition', label: 'Heart Condition' },
    { value: 'pregnancy', label: 'Pregnancy' },
    { value: 'other', label: 'Other' },
];

export default function Home() {
  const { toast } = useToast();
  const [instructions, setInstructions] = useState<PersonalizedFirstAidInstructionsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      accidentType: "",
      ageGroup: "",
      healthFactors: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setInstructions(null);
    try {
      const result = await getPersonalizedFirstAidInstructions(values);
      setInstructions(result);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Failed to get first aid instructions. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const renderInstructions = (text: string) => {
    return text.split('\n').map((step, index) => {
      if (!step.trim()) return null;
      
      const isNumberedStep = /^\d+\.\s/.test(step.trim());
      const stepNumberMatch = step.trim().match(/^(\d+)/);
      const stepNumber = stepNumberMatch ? stepNumberMatch[1] : '•';
      const stepText = step.trim().replace(/^\d+\.\s*/, '');

      return (
        <div key={index} className="flex items-start gap-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold shrink-0 mt-1 text-sm">
            {isNumberedStep ? stepNumber : '•'}
          </div>
          <p className="text-foreground/90 pt-1.5">{stepText}</p>
        </div>
      );
    });
  };

  return (
    <main className="container mx-auto max-w-3xl px-4 py-8 md:py-12">
      <header className="flex flex-col items-center text-center mb-10">
        <HeartPulse className="w-16 h-16 mb-4 text-primary" />
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">First Aid Ally</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Instant, personalized first aid guidance when you need it most.
        </p>
      </header>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Get Your Personalized Instructions</CardTitle>
          <CardDescription>Fill out the details below to receive tailored first aid steps.</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="accidentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Accident Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select the type of accident" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {accidentTypes.map(item => (
                          <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ageGroup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient's Age Group</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select the patient's age group" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ageGroups.map(item => (
                            <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="healthFactors"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Relevant Health Factors</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select any known health conditions" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                         {healthFactors.map(item => (
                            <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {isLoading ? "Generating..." : "Get Instructions"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <section className="mt-10 space-y-6">
        {isLoading && (
          <div className="space-y-6">
            <Skeleton className="h-20 w-full" />
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <Skeleton className="h-8 w-8 rounded-full shrink-0" />
                    <div className="w-full space-y-2 pt-1.5">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {instructions && (
          <div className="space-y-6">
            {instructions.emergencyWarning && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Emergency Warning!</AlertTitle>
                <AlertDescription>
                  {instructions.emergencyWarning}
                </AlertDescription>
              </Alert>
            )}

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl">Step-by-Step Instructions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {renderInstructions(instructions.instructions)}
              </CardContent>
            </Card>
          </div>
        )}
      </section>
    </main>
  );
}
