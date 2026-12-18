import Joi from "joi";

export const BookingValidations = Joi.object({
  roomId: Joi.string().hex().length(24).required(),
  userEmail: Joi.string().email().trim().required(),
  startTime: Joi.date().iso().required(),
  endTime: Joi.date().iso().greater(Joi.ref("startTime")).required().messages({
      "date.greater": "End time must be greater than start time",
    }),
});
