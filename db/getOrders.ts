import { Prisma } from "@prisma/client";
import { prisma } from "@/db/db";
import { drinkWithIngredients, orderUser } from "@/db/orderIncludes";

export const getUserOrdersForEvent = async (
  userId: string,
  eventId: string,
) => {
  const orders = await prisma.order.findMany({
    where: {
      userId,
      eventId,
    },
    include: drinkWithIngredients,
  });

  return orders;
};

export const getOrderById = async (orderId: string) => {
  return prisma.order.findUnique({
    where: { id: orderId },
  });
};

export const getUserOrderById = async (userId: string, orderId: string) => {
  return prisma.order.findUnique({
    where: { id: orderId, user: { id: userId } },
    include: {
      drink: true,
    },
  });
};

export const getOrderByIdWithUserAndIngredients = async (orderId: string) => {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: {
      ...drinkWithIngredients,
      ...orderUser,
    },
  });
};

export const getAllOrdersForEvent = async (eventId: string) => {
  const orders = await prisma.order.findMany({
    where: {
      eventId,
    },
    include: {
      ...drinkWithIngredients,
      ...orderUser,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return orders;
};

export const getPastEventsWithUserOrders = (userId: string) => {
  // Only served drinks: nothing closes unfinished orders when an event ends,
  // so any other status would stay "Pending" or "Mixing" forever.
  const servedToUser = {
    userId,
    status: "COMPLETED",
  } satisfies Prisma.OrderWhereInput;

  return prisma.event.findMany({
    where: {
      status: "COMPLETED",
      Order: { some: servedToUser },
    },
    orderBy: {
      eventDate: "desc",
    },
    select: {
      id: true,
      title: true,
      eventDate: true,
      image: true,
      Order: {
        where: servedToUser,
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          quantity: true,
          isVirgin: true,
          drink: {
            select: {
              name: true,
              slug: true,
              image: true,
              ingredients: {
                select: { ingredient: { select: { isAlcoholic: true } } },
              },
            },
          },
        },
      },
    },
  });
};
