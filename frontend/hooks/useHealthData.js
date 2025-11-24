import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import GoogleFit, { Scopes } from 'react-native-google-fit';

const useHealthData = () => {
  const [steps, setSteps] = useState(0);
  const [distance, setDistance] = useState(0);
  const [flights, setFlights] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      console.log('Google Fit only supported on Android.');
      return;
    }

    const authorizeAndFetch = async () => {
      try {
        const options = {
          scopes: [
            Scopes.FITNESS_ACTIVITY_READ,
            Scopes.FITNESS_LOCATION_READ,
          ],
        };

        // Authorize Google Fit
        const authResult = await GoogleFit.authorize(options);

        if (!authResult.success) {
          console.log('❌ Google Fit authorization failed');
          return;
        }

        console.log('✅ Google Fit Authorized');

        // Define date range (today)
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date();

        // --- Steps ---
        const stepSamples = await GoogleFit.getDailyStepCountSamples({
          startDate: start.toISOString(),
          endDate: end.toISOString(),
        });

        const totalSteps = stepSamples.reduce((sum, dataset) => {
          const stepsFromSource = dataset.steps?.reduce(
            (acc, s) => acc + s.value,
            0
          );
          return sum + (stepsFromSource || 0);
        }, 0);

        setSteps(totalSteps);

        // --- Distance ---
        const distanceSamples = await GoogleFit.getDailyDistanceSamples({
          startDate: start.toISOString(),
          endDate: end.toISOString(),
        });

        const totalDistance = distanceSamples.reduce(
          (sum, d) => sum + (d.distance || 0),
          0
        );
        setDistance(totalDistance);

        // --- Floors Climbed (approximation) ---
        const climbSamples = await GoogleFit.getDailyStepCountSamples({
          startDate: start.toISOString(),
          endDate: end.toISOString(),
        });

        const totalFlights = climbSamples.reduce((sum, dataset) => {
          const floors =
            dataset.steps?.reduce(
              (acc, s) => acc + s.value,
              0
            ) || 0;
          return sum + floors;
        }, 0);

        setFlights(totalFlights);
      } catch (error) {
        console.error('Error fetching data from Google Fit:', error);
      }
    };

    authorizeAndFetch();
  }, []);

  return { steps, distance, flights };
};

export default useHealthData;
