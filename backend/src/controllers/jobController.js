
import mongoose from "mongoose";
import { z } from "zod";
import { Job } from "../models/Job.js";
import { JobApplication } from "../models/JobApplication.js";
import { EmploymentRecord } from "../models/EmploymentRecord.js";
import { Notification } from "../models/Notification.js";
import { HttpError } from "../utils/httpError.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";
import { Lookup } from "../models/Lookup.js";
import { User } from "../models/User.js";
import { JobOfficeApplication } from "../models/JobOfficeApplication.js";

const MANAGER_ROLES = ["job_manager", "admin", "superadmin"];
const APPLICATION_STATUSES = ["reviewing", "shortlisted", "contacted", "hired", "rejected"];

const createSchema = z.object({
  title: z.string().trim().min(3).max(160),
  company: z.string().trim().min(2).max(160),
  description: z.string().trim().min(10).max(12000),
  location: z.string().trim().max(160).optional(),
  jobTypes: z.array( z.string().regex(/^[a-f\d]{24}$/i)).min(1).max(30),
  indigeneOnly: z.boolean().optional().default(false),
  closingAt: z.coerce.date().optional()
});

const updateApplicationSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
  managerNotes: z.string().trim().max(5000).optional()
}).strict();

const updateEmploymentStatusSchema = z
  .object({
    employmentStatus: z.enum([
      "employed",
      "self-employed",
      "unemployed",
    ]),
  })
  .strict();

 const createJobOfficeApplicationSchema = z.object({
  jobTypes: z
    .array(z.string().regex(/^[a-f\d]{24}$/i))
    .min(1)
    .max(30),

  cvUrl: z.string().url().max(2048),

  cvPath: z.string().max(2048).optional().default(""),
}).strict();


const managerApplicationsQuerySchema = z.object({
  status: z.enum([
    "submitted",
    "reviewing",
    "shortlisted",
    "contacted",
    "hired",
    "rejected",
    "withdrawn",
  ]).optional(),

  jobId: z.string().regex(/^[a-f\d]{24}$/i).optional(),

  q: z.string().trim().max(100).optional(),
});

const managerPeopleQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  indigeneStatus: z.enum([
    "indigene",
    "non_indigene",
    "undisclosed",
  ]).optional(),
  compound: z.string().trim().max(100).optional(),
  jobType: z.string().regex(/^[a-f\d]{24}$/i).optional(),
});

function requireValidId(id, label = "ID") {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, `Invalid ${label}`);
  }
}

async function ensureJobManagerAccess(job, user) {
  const isOwner = job.createdBy.toString() === user.id;
  const isManager = MANAGER_ROLES.includes(user.role);

  if (!isOwner && !isManager) {
    throw new HttpError(403, "Insufficient permissions");
  }
}

export async function listJobs(req, res) {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { status: "published" };

  if (req.query.jobType) {
  if (!mongoose.isValidObjectId(req.query.jobType)) {
    throw new HttpError(400, "Invalid job type ID");
  }

  filter.jobTypes = req.query.jobType;
}
  if (req.query.q) filter.$text = { $search: String(req.query.q).slice(0, 100) };
  if (req.query.indigeneOnly === "true") {
    filter["eligibility.indigeneOnly"] = true;
  }

  const [data, total] = await Promise.all([
    Job.find(filter)
      .select("-__v")
      .populate("jobTypes", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Job.countDocuments(filter)
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function getJob(req, res) {
  requireValidId(req.params.id, "job ID");

  const job = await Job.findOne({
    _id: req.params.id,
    status: { $ne: "draft" }
  })
    .populate("jobTypes", "name")
    .lean();

  if (!job) throw new HttpError(404, "Job not found");

  res.json({ data: job });
}

export async function createJob(req, res) {
  const input = createSchema.parse(req.body);

  const uniqueJobTypes = [...new Set(input.jobTypes)];

const validCount = await Lookup.countDocuments({
  _id: { $in: uniqueJobTypes },
  kind: "jobType",
  active: true
});

if (validCount !== uniqueJobTypes.length) {
  throw new HttpError(400, "Select valid job types from the available list");
}

input.jobTypes = uniqueJobTypes;

  const job = await Job.create({
    title: input.title,
    company: input.company,
    description: input.description,
    location: input.location,
    jobTypes: [...new Set(input.jobTypes)],
    eligibility: { indigeneOnly: input.indigeneOnly },
    closingAt: input.closingAt,
    createdBy: req.user.id,
    status: "published"
  });

  res.status(201).json({ data: job });
}

export async function applyToJob(req, res) {
  requireValidId(req.params.id, "job ID");

  const input = z.object({
    coverLetter: z.string().max(5000).optional().default(""),
    cvUrl: z.union([
      z.string().url().max(2048),
      z.literal("")
    ]).optional().default("")
  }).strict().parse(req.body);

  const job = await Job.findOne({
    _id: req.params.id,
    status: "published"
  });

  if (!job) throw new HttpError(404, "Job is not available");

  if (job.closingAt && job.closingAt < new Date()) {
    throw new HttpError(400, "The application deadline has passed");
  }

  if (
    job.eligibility.indigeneOnly &&
    req.user.indigeneStatus !== "indigene"
  ) {
    throw new HttpError(403, "This job is restricted to eligible indigenes");
  }

  let application;

  try {
    application = await JobApplication.create({
      job: job.id,
      applicant: req.user.id,
      ...input
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new HttpError(409, "You have already applied for this job");
    }
    throw error;
  }

  await Job.updateOne(
    { _id: job.id },
    { $inc: { applicationCount: 1 } }
  );

  res.status(201).json({ data: application });
}

export async function createJobOfficeApplication(req, res) {
  const input = createJobOfficeApplicationSchema.parse(req.body);

  const uniqueJobTypes = [...new Set(input.jobTypes)];

  const validCount = await Lookup.countDocuments({
    _id: { $in: uniqueJobTypes },
    kind: "jobType",
    active: true,
  });

  if (validCount !== uniqueJobTypes.length) {
    throw new HttpError(
      400,
      "Select valid job types from the available list"
    );
  }

  const application = await JobOfficeApplication.create({
    applicant: req.user.id,
    jobTypes: uniqueJobTypes,
    cvUrl: input.cvUrl,
    cvPath: input.cvPath || "",
  });

  const populatedApplication = await JobOfficeApplication.findById(
    application._id
  )
    .populate("applicant", "firstName surname email phone")
    .populate("jobTypes", "name")
    .lean();

  res.status(201).json({
    data: populatedApplication,
    message: "Your application was submitted to the Job Office",
  });
}

export async function listJobApplications(req, res) {
  requireValidId(req.params.id, "job ID");

  const job = await Job.findById(req.params.id).select("createdBy");
  if (!job) throw new HttpError(404, "Job not found");

  await ensureJobManagerAccess(job, req.user);

  const { page, limit, skip } = getPagination(req.query);
  const filter = { job: req.params.id };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const [data, total] = await Promise.all([
    JobApplication.find(filter)
      .populate(
  "applicant",
  "firstName middleName surname email phone profilePictureUrl indigeneStatus compound jobTypes employmentProfile"
)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    JobApplication.countDocuments(filter)
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function listMyApplications(req, res) {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { applicant: req.user.id };

  const [data, total] = await Promise.all([
    JobApplication.find(filter)
      .select("-managerNotes -reviewedBy")
      .populate("job", "title company status closingAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    JobApplication.countDocuments(filter)
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function updateJobApplicationStatus(req, res) {
  requireValidId(req.params.applicationId, "application ID");

  const input = updateApplicationSchema.parse(req.body);

  const application = await JobApplication.findById(req.params.applicationId);
  if (!application) throw new HttpError(404, "Application not found");

  const job = await Job.findById(application.job);
  if (!job) throw new HttpError(404, "Associated job not found");

  await ensureJobManagerAccess(job, req.user);

  if (application.status === "hired" && input.status !== "hired") {
    throw new HttpError(
      409,
      "This application is already marked as hired. Update the employment record separately if needed."
    );
  }

  if (input.status === "hired") {
    const existingEmployment = await EmploymentRecord.findOne({
      user: application.applicant,
      company: job.company,
      jobTitle: job.title,
      status: "employed"
    });

    if (!existingEmployment) {
      await EmploymentRecord.create({
        user: application.applicant,
        company: job.company,
        jobTitle: job.title,
        startedAt: new Date(),
        status: "employed",
        createdBy: req.user.id
      });
    }
  }

  const previousStatus = application.status;
  application.status = input.status;
  if (input.managerNotes !== undefined) {
   application.managerNotes = input.managerNotes;
  }
  application.reviewedBy = req.user.id;
  await application.save();

  if (previousStatus !== input.status) {
    await Notification.create({
      recipient: application.applicant,
      type: "job_application_status",
      title: "Job application update",
      message: `Your application for "${job.title}" at ${job.company} is now ${input.status}.`,
      resourceType: "job_application",
      resourceId: application._id
    });
  }

  res.json({
    data: {
      application,
      message: "Application status updated successfully"
    }
  });
}

export async function listMyEmploymentRecords(req, res) {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { user: req.user.id };

  if (req.query.status === "employed" || req.query.status === "ended") {
    filter.status = req.query.status;
  }

  const [data, total] = await Promise.all([
    EmploymentRecord.find(filter)
      .sort({ startedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    EmploymentRecord.countDocuments(filter)
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function listEmploymentRecords(req, res) {
  if (!MANAGER_ROLES.includes(req.user.role)) {
    throw new HttpError(403, "Insufficient permissions");
  }

  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.query.status === "employed" || req.query.status === "ended") {
    filter.status = req.query.status;
  }

  if (req.query.userId) {
    requireValidId(req.query.userId, "user ID");
    filter.user = req.query.userId;
  }

  const [data, total] = await Promise.all([
    EmploymentRecord.find(filter)
      .populate("user", "firstName surname email phone indigeneStatus compound")
      .populate("createdBy", "firstName surname")
      .sort({ startedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    EmploymentRecord.countDocuments(filter)
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

async function listJobOfficePeople(req, res, employmentStatus) {
  const query = managerPeopleQuerySchema.parse(req.query);
  const { page, limit, skip } = getPagination(req.query);

  const filter = {
    employmentStatus,
    role: "user",
    deletedAt: null,
  };

  if (query.indigeneStatus) {
    filter.indigeneStatus = query.indigeneStatus;
  }

  if (query.compound) {
    filter.compound = query.compound;
  }

  if (query.jobType) {
    filter.jobTypes = query.jobType;
  }

  if (query.q) {
    const search = query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { firstName: { $regex: search, $options: "i" } },
      { surname: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }

  const [data, total] = await Promise.all([
    User.find(filter)
      .select(
        "firstName middleName surname email phone profilePictureUrl employmentStatus indigeneStatus compound jobTypes employmentProfile createdAt"
      )
      .populate("jobTypes", "name")
      .sort({ surname: 1, firstName: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function listJobOfficeEmployedPeople(req, res) {
  return listJobOfficePeople(req, res, "employed");
}

export async function listJobOfficeUnemployedPeople(req, res) {
  return listJobOfficePeople(req, res, "unemployed");
}

export async function updateJobOfficeEmploymentStatus(req, res) {
  requireValidId(req.params.userId, "User ID");

  const { employmentStatus } = updateEmploymentStatusSchema.parse(req.body);

  const user = await User.findOneAndUpdate(
    {
      _id: req.params.userId,
      role: "user",
      deletedAt: null,
    },
    {
      $set: { employmentStatus },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select(
    "firstName middleName surname email phone employmentStatus indigeneStatus compound"
  );

  if (!user) {
    throw new HttpError(404, "User not found");
  }

  res.json({
    message: "Employment status updated successfully",
    data: user,
  });
}

export async function listJobOfficeApplications(req, res) {
  const query = managerApplicationsQuerySchema.parse(req.query);
  const { page, limit, skip } = getPagination(req.query);

  const filter = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.q) {
    const search = query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const matchingUsers = await User.find({
      $or: [
        { firstName: { $regex: search, $options: "i" } },
        { surname: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ],
    }).select("_id");

    filter.applicant = {
      $in: matchingUsers.map((user) => user._id),
    };
  }

  const [data, total] = await Promise.all([
    JobOfficeApplication.find(filter)
      .populate(
        "applicant",
        "firstName middleName surname email phone profilePictureUrl indigeneStatus compound employmentStatus jobTypes employmentProfile"
      )
      .populate("jobTypes", "name")
      .populate("reviewedBy", "firstName surname")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    JobOfficeApplication.countDocuments(filter),
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function updateJobOfficeApplicationStatus(req, res) {
  requireValidId(req.params.applicationId, "application ID");

  const input = z
    .object({
      status: z.literal("hired"),
    })
    .strict()
    .parse(req.body);

  const application = await JobOfficeApplication.findById(
    req.params.applicationId
  );

  if (!application) {
    throw new HttpError(404, "Job Office application not found");
  }

  if (application.status === "hired") {
    throw new HttpError(409, "This applicant has already been hired");
  }

  const applicant = await User.findOne({
    _id: application.applicant,
    role: "user",
    deletedAt: null,
  });

  if (!applicant) {
    throw new HttpError(404, "Applicant not found");
  }

  application.status = "hired";
  application.reviewedBy = req.user.id;

  await application.save();

  if (applicant.employmentStatus === "unemployed") {
    applicant.employmentStatus = "employed";
    await applicant.save();
  }

  const updatedApplication = await JobOfficeApplication.findById(
    application._id
  )
    .populate(
      "applicant",
      "firstName middleName surname email phone employmentStatus"
    )
    .populate("jobTypes", "name")
    .populate("reviewedBy", "firstName surname")
    .lean();

  res.json({
    data: updatedApplication,
    message: "Applicant hired successfully",
  });
}

export async function listMyJobOfficeApplications(req, res) {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {
    applicant: req.user.id,
  };

  const [data, total] = await Promise.all([
    JobOfficeApplication.find(filter)
      .select("-managerNotes -reviewedBy")
      .populate("jobTypes", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    JobOfficeApplication.countDocuments(filter),
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function listManagerCreatedJobs(req, res) {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {
    createdBy: req.user.id,
  };

  const [data, total] = await Promise.all([
    Job.find(filter)
      .populate("jobTypes", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Job.countDocuments(filter),
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function closeJob(req, res) {
  requireValidId(req.params.id, "job ID");

  const job = await Job.findById(req.params.id);

  if (!job) {
    throw new HttpError(404, "Job not found");
  }

  if (job.createdBy.toString() !== req.user.id) {
    throw new HttpError(403, "You can only close jobs you created");
  }

  if (job.status === "closed") {
    return res.json({
      data: job,
      message: "This job is already closed",
    });
  }

  job.status = "closed";
  await job.save();

  res.json({
    data: job,
    message: "Job closed successfully",
  });
}

export async function deleteJob(req, res) {
  requireValidId(req.params.id, "job ID");

  const job = await Job.findById(req.params.id);

  if (!job) {
    throw new HttpError(404, "Job not found");
  }

  if (job.createdBy.toString() !== req.user.id) {
    throw new HttpError(403, "You can only delete jobs you created");
  }

  const applicationCount = await JobApplication.countDocuments({
    job: job._id,
  });

  if (applicationCount > 0) {
    throw new HttpError(
      409,
      "This job has applicants. Close it instead to preserve application history."
    );
  }

  await job.deleteOne();

  res.json({
    message: "Job deleted successfully",
  });
}

export async function endEmploymentRecord(req, res) {
  requireValidId(req.params.recordId, "employment record ID");

  if (!MANAGER_ROLES.includes(req.user.role)) {
    throw new HttpError(403, "Insufficient permissions");
  }

  const record = await EmploymentRecord.findById(req.params.recordId);
  if (!record) throw new HttpError(404, "Employment record not found");

  if (record.status === "ended") {
    return res.json({ data: record, message: "Employment has already ended" });
  }

  record.status = "ended";
  record.endedAt = new Date();
  await record.save();

  res.json({ data: record, message: "Employment marked as ended" });
}
