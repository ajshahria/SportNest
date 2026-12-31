import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "./api.js";
import { PRIVATE, queryClient } from "./query-client.js";

export const useSportStats = () =>
  useQuery({ queryKey: ["facilities", "sports"], queryFn: () => api("/facilities/sports") });

export const useFeaturedFacilities = () =>
  useQuery({
    queryKey: ["facilities", "featured"],
    queryFn: () => api("/facilities?featured=true"),
  });

export const useFacilities = ({ search, types }) =>
  useQuery({
    queryKey: ["facilities", "list", search, types],
    queryFn: () => api(`/facilities?${new URLSearchParams({ search, type: types.join(",") })}`),
    // Keep showing the last results while the next ones load.
    placeholderData: (previous) => previous,
  });

export const useMyFacilities = () =>
  useQuery({ queryKey: [PRIVATE, "my-facilities"], queryFn: () => api("/facilities/mine") });

export const useFacility = (id) =>
  useQuery({ queryKey: [PRIVATE, "facility", id], queryFn: () => api(`/facilities/${id}`) });

export const useAvailability = (id, date) =>
  useQuery({
    queryKey: [PRIVATE, "facility", id, "availability", date],
    queryFn: () => api(`/facilities/${id}/availability?date=${date}`),
    enabled: Boolean(date),
    staleTime: 0,
  });

export const useMyBookings = () =>
  useQuery({ queryKey: [PRIVATE, "bookings"], queryFn: () => api("/bookings") });

export const useReceivedBookings = () =>
  useQuery({
    queryKey: [PRIVATE, "received-bookings"],
    queryFn: () => api("/bookings/received"),
    staleTime: 0,
  });

export const useReviews = (facilityId) =>
  useQuery({
    queryKey: [PRIVATE, "facility", facilityId, "reviews"],
    queryFn: () => api(`/facilities/${facilityId}/reviews`),
  });

/** My finished games that can be reviewed, each with the review I left there or null. */
export const useMyReviews = () =>
  useQuery({ queryKey: [PRIVATE, "my-reviews"], queryFn: () => api("/reviews/mine") });

// Any change can affect lists, counts and free hours, so everything refetches.
const refreshAll = () => queryClient.invalidateQueries();

export const useSaveFacility = (id) =>
  useMutation({
    mutationFn: (facility) =>
      id
        ? api(`/facilities/${id}`, { method: "PUT", json: facility })
        : api("/facilities", { method: "POST", json: facility }),
    onSuccess: refreshAll,
  });

export const useDeleteFacility = () =>
  useMutation({
    mutationFn: (id) => api(`/facilities/${id}`, { method: "DELETE" }),
    onSuccess: refreshAll,
  });

export const useCreateBooking = () =>
  useMutation({
    mutationFn: (booking) => api("/bookings", { method: "POST", json: booking }),
    // Also after a failure: someone else may have taken the slot.
    onSettled: refreshAll,
  });

export const useCancelBooking = () =>
  useMutation({
    mutationFn: (id) => api(`/bookings/${id}/cancel`, { method: "PATCH" }),
    onSettled: refreshAll,
  });

/** `decision` is "confirm" or "decline". */
export const useAnswerBooking = () =>
  useMutation({
    mutationFn: ({ id, decision }) => api(`/bookings/${id}/${decision}`, { method: "PATCH" }),
    onSettled: refreshAll,
  });

/** Edits the review with this `id`, or adds one for `booking_id`. */
export const useSaveReview = () =>
  useMutation({
    mutationFn: ({ id, booking_id, rating, comment }) =>
      id
        ? api(`/reviews/${id}`, { method: "PUT", json: { rating, comment } })
        : api("/reviews", { method: "POST", json: { booking_id, rating, comment } }),
    onSettled: refreshAll,
  });

export const useDeleteReview = () =>
  useMutation({
    mutationFn: (id) => api(`/reviews/${id}`, { method: "DELETE" }),
    onSettled: refreshAll,
  });

export const useUploadImage = () =>
  useMutation({ mutationFn: (file) => api("/uploads", { method: "POST", file }) });
