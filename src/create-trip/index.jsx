import React, { useEffect, useState } from "react"
import PlaceInput from "../components/custom/PlaceInput";
import { Input } from "@/components/ui/input"
import { AI_PROMPT, SelectBudgetOptions, SelectTravelList } from "@/constants/options"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { chatSession } from "@/service/AIModal"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FcGoogle } from "react-icons/fc";
import { useGoogleLogin } from "@react-oauth/google"
import axios from "axios"
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/service/firebaseConfig"
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useNavigate } from "react-router-dom"

const MAX_DAYS = 5;

// Reads the JSON from the AI reply, even if it has extra text around it
const parseTrip = (text) =>
  JSON.parse(text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1));

function CreateTrip() {
  const [formData, setFormData] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  useEffect(() => {
    console.log(formData)
  }, [formData])

  const login = useGoogleLogin({
    onSuccess: (codeResp) => GetUserProfile(codeResp),
    onError: (error) => console.log(error)
  })

  const OnGenerateTrip = async () => {
    const user = localStorage.getItem('user')
    if (!user) {
      setOpenDialog(true)
      return;
    }

    const days = Number(formData?.totalDays);

    if (!formData?.location || !formData?.totalDays || !formData?.budget || !formData?.traveler) {
      toast("Please fill all details!")
      return;
    }

    if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) {
      toast(`Please create a trip for 1 to ${MAX_DAYS} days. Maximum is ${MAX_DAYS} days.`)
      return;
    }

    toast("Generating Response.");
    setLoading(true);

    const FINAL_PROMPT = AI_PROMPT
      .replaceAll('{location}', formData.location)
      .replaceAll('{totalDays}', days)
      .replaceAll('{traveler}', formData.traveler)
      .replaceAll('{budget}', formData.budget)
      + ` IMPORTANT: The "itinerary" array must contain exactly ${days} day objects, with "day" numbered 1 to ${days}. Use the same JSON keys as the earlier example, but ignore its number of days.`
            + ` Also include a top-level "restaurantOptions" array with 4 well-known, real restaurants in ${formData.location} that suit the budget. Each object needs "restaurantName", "address", "cuisine", "famousDish", "priceRange" and "rating".`

    try {
      let tripData;
      // Try twice in case the AI returns fewer days than asked
      for (let attempt = 0; attempt < 2; attempt++) {
        const result = await chatSession.sendMessage(FINAL_PROMPT);
        tripData = parseTrip(result.response.text());
        if (tripData?.itinerary?.length === days) break;
      }
      if (tripData?.itinerary?.length !== days) {
        console.warn("Unexpected itinerary:", tripData);
        toast(`Could not create all ${days} days. Please try again.`);
        return;
      }
      await SaveAiTrip(tripData);
    } catch (error) {
      console.error(error);
      toast("Could not generate your trip. Please try again in a minute.");
    } finally {
      setLoading(false);
    }
  }

  const SaveAiTrip = async (tripData) => {
    const user = JSON.parse(localStorage.getItem("user"));
    const docId = Date.now().toString();

    await setDoc(doc(db, "AiTrips", docId), {
      userSelection: formData,
      tripData,
      userEmail: user?.email,
      id: docId
    });
    navigate('/view-trip/' + docId);
  }

  const GetUserProfile = (tokenInfo) => {
    axios.get('https://www.googleapis.com/oauth2/v1/userinfo', {
      headers: {
        Authorization: `Bearer ${tokenInfo?.access_token}`,
        Accept: 'application/json'
      }
    }).then((resp) => {
      localStorage.setItem('user', JSON.stringify(resp.data));
      setOpenDialog(false);
      OnGenerateTrip();
    }).catch((error) => {
      console.error(error);
      toast("Sign in failed. Please try again.");
    })
  }

  return (
    <div className="px-5 mt-12 sm:px-10 md:px-32 lg:px-56 xl:px-72">
      <div>
        <h2 className="font-bold text-3xl">Tell us your travel preferences 🌍✈️🌴</h2>
        <p className="mt-3 text-gray-600 text-xl">Just provide some basic information, and our trip planner will generate a customized itinerary based on your preferences.</p>
      </div>

      <div className="mt-20 flex flex-col gap-10">
        <div className="mb-5">
          <label className="text-xl mb-3 font-medium">What is destination of choice?</label>
          <PlaceInput onSelect={(v) => handleInputChange('location', v.label)} />
        </div>

        <div className="mb-5">
          <label className="text-xl font-medium">How many days are you planning your trip? (Max {MAX_DAYS})</label>
          <Input placeholder="Ex. 3 (max 5 days)" type="number" min="1" max={MAX_DAYS}
            onChange={(v) => handleInputChange('totalDays', v.target.value)} />
          {Number(formData?.totalDays) > MAX_DAYS && (
            <p className="text-sm text-red-500 mt-2">Maximum is {MAX_DAYS} days.</p>
          )}
        </div>

        <div>
          <label className="text-xl my-3 font-medium">What is Your Budget?</label>
          <p>The budget is exclusively allocated for activities and dining purposes.</p>
          <div className="grid grid-cols-3 gap-5 mt-5 mb-5">
            {SelectBudgetOptions.map((item, index) => (
              <div key={index}
                onClick={() => handleInputChange('budget', item.title)}
                className={`cursor-pointer p-4 border rounded-lg hover:shadow-lg
                ${formData?.budget == item.title && 'shadow-lg border-cyan-500'}`}>
                <h2 className="text-3xl">{item.icon}</h2>
                <h2 className="font-bold text-lg">{item.title}</h2>
                <h2 className="text-sm text-gray-500">{item.desc}</h2>
              </div>
            ))}
          </div>

          <label className="text-xl font-medium my-3">Who do you plan on traveling with on your next adventure?</label>
          <div className="grid grid-cols-3 gap-5 mt-5">
            {SelectTravelList.map((item, index) => (
              <div key={index}
                onClick={() => handleInputChange('traveler', item.people)}
                className={`cursor-pointer p-4 border rounded-lg hover:shadow-lg
                ${formData?.traveler == item.people && 'shadow-lg border-cyan-500'}`}>
                <h2 className="text-3xl">{item.icon}</h2>
                <h2 className="text-lg font-bold">{item.title}</h2>
                <h2 className="text-sm text-gray-500">{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="my-10 flex justify-end">
        <Button onClick={OnGenerateTrip} disabled={loading}>
          {loading
            ? <AiOutlineLoading3Quarters className="h-7 w-7 animate-spin" />
            : 'Generate Trip'}
        </Button>
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="sr-only">Sign In</DialogTitle>
            <DialogDescription asChild>
              <div>
                <div className="flex gap-2">
                  <div className="w-12 h-12 rounded-full overflow-hidden">
                    <img src="/1.png" alt="Ai Voyage logo" className="w-full h-full object-cover" />
                  </div>
                  <h1 className="m-1.5 font-extrabold text-2xl text-gray-500">Ai Voyage</h1>
                </div>
                <h2 className="font-bold text-lg mt-6">Sign In with Google</h2>
                <p>Sign In to the App with Google authentication securely</p>
                <Button onClick={login} className="w-full mt-5 flex gap-4 items-center">
                  <FcGoogle className="h-7 w-7" />
                  Sign In With Google
                </Button>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CreateTrip